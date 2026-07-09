from fastapi import APIRouter, Depends, status, Request, Query, Header
from sqlalchemy.orm import Session
from sse_starlette.sse import EventSourceResponse
from typing import Dict, Any, Optional
import uuid
import json
import redis
import asyncio
from datetime import datetime

from src.core.database import get_db, SessionLocal
from src.middleware.scoping import get_current_user_membership
from src.models.evaluation import ToolRun, RunSpec, NormalizedResult, RawResult, NormalizedSample
from src.core.errors import LabLexException
from src.core.config import settings
from pydantic import BaseModel
from typing import List, Dict, Any, Optional


from src.core.idempotency import idempotent_endpoint
from src.core.quotas import check_concurrent_quota, check_monthly_quota, check_duplicate_runspec_config
from src.core.audit_logger import audit_action, log_audit_event

router = APIRouter()

try:
    redis_client = redis.Redis.from_url(settings.REDIS_URL, decode_responses=True, socket_timeout=1.0)
except Exception as e:
    redis_client = None


def _is_manual_external_runspec(runspec: RunSpec, tenant_id: str, db: Session) -> bool:
    from src.models.evaluation import Manifest

    benchmark_snapshot = runspec.snapshots.get("benchmark") if runspec.snapshots else None
    if benchmark_snapshot:
        return benchmark_snapshot.get("execution_mode") == "manual_external"

    benchmark_ref = runspec.components.get("benchmark")
    if not benchmark_ref:
        return False

    benchmark_manifest = db.query(Manifest).filter(
        Manifest.tenant_id == tenant_id,
        Manifest.kind == "benchmark",
        (Manifest.id == benchmark_ref) | (Manifest.manifest_id == benchmark_ref)
    ).first()
    return bool(benchmark_manifest and benchmark_manifest.content.get("execution_mode") == "manual_external")


def _raise_execution_boundary_blocked() -> None:
    raise LabLexException(
        code="CONTROL_PLANE_ONLY",
        message="Only manual external evidence sessions are available in the production control-plane flow.",
        status_code=422,
    )

@router.post("/runs", status_code=status.HTTP_201_CREATED)
@idempotent_endpoint()
@audit_action("trigger_run", "run")
async def trigger_run(
    payload: Dict[str, Any],
    request: Request,
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership)
):
    user_id, tenant_id, role = auth
    runspec_id = payload.get("runspec_id")

    if not runspec_id:
        raise LabLexException(
            code="VALIDATION_ERROR",
            message="Missing required field 'runspec_id'.",
            status_code=400
        )

    runspec = db.query(RunSpec).filter(
        RunSpec.id == runspec_id,
        RunSpec.tenant_id == tenant_id
    ).first()

    if not runspec:
        raise LabLexException(
            code="NOT_FOUND",
            message="Evaluation plan not found.",
            status_code=404
        )

    if runspec.status != "locked":
        raise LabLexException(
            code="INVALID_STATE",
            message="Cannot create a session from an unlocked evaluation plan. Validate and lock it first.",
            status_code=400
        )

    check_concurrent_quota(tenant_id, db)
    check_monthly_quota(tenant_id, db)
    check_duplicate_runspec_config(tenant_id, runspec_id, db)

    if not _is_manual_external_runspec(runspec, tenant_id, db):
        _raise_execution_boundary_blocked()

    import secrets
    run = ToolRun(
        id=str(uuid.uuid4()),
        tenant_id=tenant_id,
        runspec_id=runspec_id,
        batch_id=payload.get("batch_id"),
        status="PENDING_EVIDENCE",
        webhook_token=secrets.token_urlsafe(32)
    )

    db.add(run)
    db.commit()
    db.refresh(run)

    from src.core.tasks import publish_progress
    publish_progress(run.id, "PENDING_EVIDENCE", 0, "Session created, awaiting manual evidence.", {})

    return {
        "id": run.id,
        "runspec_id": run.runspec_id,
        "status": run.status,
        "created_at": run.created_at
    }


@router.get("/runs")
async def list_runs(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership)
):
    user_id, tenant_id, role = auth
    query = db.query(ToolRun).filter(ToolRun.tenant_id == tenant_id).order_by(ToolRun.created_at.desc())
    total_count = query.count()
    runs = query.offset(skip).limit(limit).all()
    return {
        "items": [
            {
                "id": r.id,
                "runspec_id": r.runspec_id,
                "status": r.status,
                "created_at": r.created_at,
                "updated_at": r.updated_at
            } for r in runs
        ],
        "total_count": total_count,
        "skip": skip,
        "limit": limit
    }

@router.get("/runs/{id}")
async def get_run_status(
    id: str,
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership)
):
    user_id, tenant_id, role = auth
    run = db.query(ToolRun).filter(
        ToolRun.id == id,
        ToolRun.tenant_id == tenant_id
    ).first()
    
    if not run:
        raise LabLexException(
            code="NOT_FOUND",
            message="Evaluation run not found.",
            status_code=404
        )
        
    from src.core.masking import mask_value
    return {
        "id": run.id,
        "runspec_id": run.runspec_id,
        "status": run.status,
        "error_message": mask_value(run.error_message) if run.error_message else None,
        "created_at": run.created_at,
        "updated_at": run.updated_at
    }

def load_raw_result_payload(storage_path: str) -> dict:
    import json
    import os
    if not storage_path:
        return {}
    if storage_path.startswith("minio://"):
        try:
            import boto3
            from botocore.config import Config
            from src.core.config import settings
            parts = storage_path[8:].split("/", 1)
            bucket = parts[0]
            key = parts[1]
            s3 = boto3.client(
                "s3",
                endpoint_url=f"http://{settings.MINIO_ENDPOINT}",
                aws_access_key_id=settings.MINIO_ACCESS_KEY,
                aws_secret_access_key=settings.MINIO_SECRET_KEY,
                config=Config(signature_version="s3v4"),
                region_name="us-east-1"
            )
            response = s3.get_object(Bucket=bucket, Key=key)
            return json.loads(response["Body"].read().decode("utf-8"))
        except Exception:
            return {}
    elif storage_path.startswith("local://"):
        try:
            local_path = storage_path[8:]
            if os.path.exists(local_path):
                with open(local_path, "r", encoding="utf-8") as f:
                    return json.load(f)
        except Exception:
            return {}
    return {}

@router.get("/runs/{id}/results")
async def get_run_results(
    id: str,
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership)
):
    user_id, tenant_id, role = auth
    run = db.query(ToolRun).filter(
        ToolRun.id == id,
        ToolRun.tenant_id == tenant_id
    ).first()
    
    if not run:
        raise LabLexException(
            code="NOT_FOUND",
            message="Evaluation run not found.",
            status_code=404
        )
    
    from src.core.masking import mask_value
 
    raw_res = run.raw_results[0] if run.raw_results else None
    norm_res = run.normalized_results[0] if run.normalized_results else None
    
    evidence_metadata = None
    if raw_res and raw_res.storage_status != "expired":
        raw_payload = load_raw_result_payload(raw_res.storage_path)
        if raw_payload:
            evidence_metadata = raw_payload.get("evidence_metadata")
            if evidence_metadata:
                evidence_metadata = mask_value(evidence_metadata)
    
    samples_list = []
    if norm_res:
        samples_list = [
            {
                "sample_id": s.sample_id,
                "input_text": s.input_text,
                "expected_output": s.expected_output,
                "output_text": s.output_text,
                "error_message": mask_value(s.error_message) if s.error_message else None,
                "metrics": s.metrics,
                "latency_ms": s.latency_ms,
                "status": s.status
            } for s in norm_res.samples
        ]
        
    return {
        "run_id": run.id,
        "status": run.status,
        "raw_result": {
            "id": raw_res.id,
            "storage_path": "<masked>",
            "storage_status": raw_res.storage_status,
            "source_type": raw_res.source_type
        } if raw_res else None,
        "normalized_result": {
            "id": norm_res.id,
            "normalization_status": norm_res.normalization_status,
            "warnings": mask_value(norm_res.warnings) if norm_res.warnings else [],
            "metrics_summary": norm_res.metrics_summary,
            "samples": samples_list
        } if norm_res else None,
        "evidence_metadata": evidence_metadata
    }

# Event Generator for Server-Sent Events (SSE)
async def sse_event_generator(run_id: str, request: Request, last_event_id: Optional[str] = None, db: Optional[Session] = None):
    """
    Subscribes to Redis Pub/Sub events for the specific run_id and yields SSE events,
    with database-backed event replay and heartbeats.
    """
    import time
    from src.models.evaluation import RunEvent

    # 1. Replay missed events from database if client disconnected/reconnected
    local_db = db or SessionLocal()
    try:
        events = local_db.query(RunEvent).filter(RunEvent.run_id == run_id).order_by(RunEvent.created_at.asc()).all()
        
        events_to_replay = events
        if last_event_id:
            found_idx = -1
            for idx, ev in enumerate(events):
                if ev.id == last_event_id:
                    found_idx = idx
                    break
            if found_idx != -1:
                events_to_replay = events[found_idx + 1:]
        
        from src.core.masking import mask_value
        for ev in events_to_replay:
            yield {
                "event": ev.event_type,
                "id": ev.id,
                "data": json.dumps(mask_value(ev.data))
            }
    except Exception as e:
        import logging
        logging.getLogger("lablex.runs").error(f"Error replaying SSE events: {e}")
    finally:
        if not db:
            local_db.close()

    # 2. Check if run is already completed. If so, terminate immediately.
    local_db = db or SessionLocal()
    try:
        run = local_db.query(ToolRun).filter(ToolRun.id == run_id).first()
        if run and run.status in ("completed", "failed", "normalization_failed"):
            return
    finally:
        if not db:
            local_db.close()

    # 3. Subscribe to Redis for live progress updates
    if not redis_client:
        yield {
            "event": "message",
            "data": json.dumps({"error": "Redis pub/sub is unavailable."})
        }
        return
        
    pubsub = redis_client.pubsub()
    channel = f"run_events:{run_id}"
    pubsub.subscribe(channel)
    
    last_heartbeat = time.time()
    
    try:
        while True:
            # Check client disconnect
            if await request.is_disconnected():
                break
                
            # Send heartbeat every 15 seconds
            now = time.time()
            if now - last_heartbeat >= 15.0:
                yield {
                    "event": "ping",
                    "data": json.dumps({"heartbeat": True, "timestamp": datetime.utcnow().isoformat()})
                }
                last_heartbeat = now

            message = pubsub.get_message(ignore_subscribe_messages=True, timeout=1.0)
            if message:
                data = message["data"]
                event_id = None
                try:
                    # If data is bytes, decode it to string first
                    if isinstance(data, bytes):
                        data_str = data.decode("utf-8")
                    else:
                        data_str = data
                    
                    payload = json.loads(data_str)
                    event_id = payload.get("event_id")
                    
                    from src.core.masking import mask_value
                    payload = mask_value(payload)
                    data = json.dumps(payload)
                except Exception:
                    from src.core.masking import mask_string
                    if isinstance(data, bytes):
                        data = mask_string(data.decode("utf-8", errors="ignore"))
                    else:
                        data = mask_string(str(data))

                yield {
                    "event": "message",
                    "id": event_id,
                    "data": data
                }
                
                # If event signals terminal state, close generator
                try:
                    payload = json.loads(data)
                    if payload.get("status") in ("completed", "failed", "normalization_failed"):
                        break
                except Exception:
                    pass
            else:
                await asyncio.sleep(0.2)
    except Exception as e:
        yield {
            "event": "message",
            "data": json.dumps({"error": f"SSE stream error: {str(e)}"})
        }
    finally:
        try:
            pubsub.unsubscribe(channel)
        except Exception:
            pass

IN_MEMORY_TOKENS = {}

@router.post("/runs/{id}/stream-token", status_code=status.HTTP_200_OK)
async def generate_stream_token(
    id: str,
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership)
):
    """
    Generates a short-lived stream token for SSE stream authentication.
    """
    import hashlib
    import secrets
    
    user_id, tenant_id, role = auth
    
    # Verify run exists and belongs to the tenant
    run = db.query(ToolRun).filter(
        ToolRun.id == id,
        ToolRun.tenant_id == tenant_id
    ).first()
    
    if not run:
        raise LabLexException(
            code="NOT_FOUND",
            message="Evaluation run not found.",
            status_code=status.HTTP_404_NOT_FOUND
        )
        
    # Generate cryptographically secure random token
    raw_token = secrets.token_hex(32)
    token_hash = hashlib.sha256(raw_token.encode()).hexdigest()
    
    # Store token in Redis or in-memory fallback
    redis_available = False
    if redis_client is not None:
        try:
            redis_client.ping()
            redis_available = True
        except Exception:
            redis_available = False
            
    if redis_available:
        redis_client.set(f"stream_token:{token_hash}", json.dumps({
            "tenant_id": tenant_id,
            "user_id": user_id,
            "run_id": id
        }), ex=30)
    else:
        if settings.ENVIRONMENT == "production":
            raise LabLexException(
                code="SERVICE_UNAVAILABLE",
                message="Secure stream token service is currently unavailable.",
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE
            )
        else:
            # Clean expired tokens to avoid leak
            now = datetime.utcnow().timestamp()
            expired_keys = [k for k, v in IN_MEMORY_TOKENS.items() if v["expires_at"] < now]
            for k in expired_keys:
                IN_MEMORY_TOKENS.pop(k, None)
                
            expires_at = now + 30.0
            IN_MEMORY_TOKENS[token_hash] = {
                "tenant_id": tenant_id,
                "user_id": user_id,
                "run_id": id,
                "expires_at": expires_at
            }
            
    return {"stream_token": raw_token}

@router.get("/runs/{id}/events")
async def run_events_stream(
    id: str,
    request: Request,
    stream_token: Optional[str] = Query(None),
    last_event_id: Optional[str] = Header(None, alias="Last-Event-ID"),
    db: Session = Depends(get_db)
):
    """
    Exposes an SSE stream at /api/v1/runs/{id}/events for real-time progress updates.
    Supports reconnection event replay via Last-Event-ID. Requires a valid stream_token.
    """
    import hashlib
    
    if not stream_token:
        raise LabLexException(
            code="UNAUTHORIZED",
            message="Authentication required. Missing stream token.",
            status_code=status.HTTP_401_UNAUTHORIZED
        )
        
    token_hash = hashlib.sha256(stream_token.encode()).hexdigest()
    
    token_data = None
    redis_available = False
    if redis_client is not None:
        try:
            redis_client.ping()
            redis_available = True
        except Exception:
            redis_available = False
            
    if redis_available:
        redis_val = redis_client.get(f"stream_token:{token_hash}")
        if redis_val:
            token_data = json.loads(redis_val)
            # Delete token immediately after first read (single-use)
            redis_client.delete(f"stream_token:{token_hash}")
    else:
        if settings.ENVIRONMENT == "production":
            raise LabLexException(
                code="SERVICE_UNAVAILABLE",
                message="Secure stream token service is currently unavailable.",
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE
            )
        else:
            in_mem_val = IN_MEMORY_TOKENS.pop(token_hash, None)
            if in_mem_val:
                if in_mem_val["expires_at"] >= datetime.utcnow().timestamp():
                    token_data = in_mem_val
                    
    if not token_data:
        raise LabLexException(
            code="UNAUTHORIZED",
            message="Invalid or expired stream token.",
            status_code=status.HTTP_401_UNAUTHORIZED
        )
        
    if token_data.get("run_id") != id:
        raise LabLexException(
            code="UNAUTHORIZED",
            message="Stream token is not authorized for this run.",
            status_code=status.HTTP_401_UNAUTHORIZED
        )
        
    if not last_event_id:
        last_event_id = request.query_params.get("last_event_id") or request.query_params.get("Last-Event-ID")
    return EventSourceResponse(sse_event_generator(id, request, last_event_id, db=db))


@router.post("/runs/batch", status_code=status.HTTP_201_CREATED)
@audit_action("trigger_batch_runs", "batch")
async def trigger_batch_runs(
    payload: Dict[str, Any],
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership)
):
    """
    Batch session start is unavailable in the production control-plane flow.
    """
    _raise_execution_boundary_blocked()


@router.get("/runs/batches/{id}")
async def get_batch_status(
    id: str,
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership)
):
    """
    Retrieve status and progress of a batch execution.
    """
    user_id, tenant_id, role = auth
    from src.models.evaluation import Batch
    batch = db.query(Batch).filter(
        Batch.id == id,
        Batch.tenant_id == tenant_id
    ).first()

    if not batch:
        raise LabLexException(
            code="NOT_FOUND",
            message="Batch not found.",
            status_code=404
        )

    return {
        "id": batch.id,
        "status": batch.status,
        "total_runs": batch.total_runs,
        "completed_runs": batch.completed_runs,
        "failed_runs": batch.failed_runs,
        "max_parallel": batch.max_parallel,
        "created_at": batch.created_at,
        "updated_at": batch.updated_at,
        "runs": [
            {
                "id": r.id,
                "runspec_id": r.runspec_id,
                "status": r.status,
                "created_at": r.created_at
            } for r in batch.tool_runs
        ]
    }


from fastapi.responses import HTMLResponse
from src.core.report import generate_run_report

@router.get("/runs/{id}/report", response_class=HTMLResponse)
async def get_run_html_report(
    id: str,
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership)
):
    user_id, tenant_id, role = auth
    # Verify run exists and belongs to tenant
    run = db.query(ToolRun).filter(
        ToolRun.id == id,
        ToolRun.tenant_id == tenant_id
    ).first()
    
    if not run:
        raise LabLexException(
            code="NOT_FOUND",
            message="Evaluation run not found.",
            status_code=404
        )
        
    report_html = generate_run_report(id, db)
    return HTMLResponse(content=report_html, status_code=200)


from fastapi.responses import StreamingResponse
import io
from src.core.report import generate_run_csv

@router.get("/runs/{id}/export/csv")
async def export_run_csv(
    id: str,
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership)
):
    """
    Exports a completed run's normalized results in CSV format.
    """
    user_id, tenant_id, role = auth
    run = db.query(ToolRun).filter(
        ToolRun.id == id,
        ToolRun.tenant_id == tenant_id
    ).first()
    
    if not run:
        raise LabLexException(
            code="NOT_FOUND",
            message="Evaluation run not found.",
            status_code=404
        )
        
    csv_content = generate_run_csv(id, db)
    if not csv_content:
        raise LabLexException(
            code="INVALID_STATE",
            message="Run has no normalized results to export.",
            status_code=400
        )
        
    buffer = io.BytesIO(csv_content.encode("utf-8"))
    return StreamingResponse(
        buffer,
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=run_{id}.csv"}
    )


@router.get("/runs/quota")
async def get_tenant_run_quota(
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership)
):
    """
    Retrieves the tenant's execution quota usage.
    """
    user_id, tenant_id, role = auth
    from src.models.evaluation import TenantQuota
    quota = db.query(TenantQuota).filter(TenantQuota.tenant_id == tenant_id).first()
    
    max_concurrent = quota.max_concurrent_runs if quota else 5
    max_monthly = quota.max_monthly_runs if quota else 100
    
    # Active runs count
    active_count = db.query(ToolRun).filter(
        ToolRun.tenant_id == tenant_id,
        ToolRun.status.in_(["queued", "running"])
    ).count()
    
    # Monthly runs count
    now = datetime.utcnow()
    start_of_month = datetime(now.year, now.month, 1)
    monthly_count = db.query(ToolRun).filter(
        ToolRun.tenant_id == tenant_id,
        ToolRun.created_at >= start_of_month
    ).count()
    
    return {
        "max_concurrent_runs": max_concurrent,
        "current_concurrent_runs": active_count,
        "max_monthly_runs": max_monthly,
        "current_monthly_runs": monthly_count,
        "rate_limit_per_minute": quota.rate_limit_per_minute if quota else 60
    }

from fastapi import Response
from src.core.report import generate_run_pdf

@router.get("/runs/{id}/export/pdf")
async def export_run_pdf(
    id: str,
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership)
):
    """
    Exports a completed run's report in PDF format.
    """
    user_id, tenant_id, role = auth
    run = db.query(ToolRun).filter(
        ToolRun.id == id,
        ToolRun.tenant_id == tenant_id
    ).first()
    
    if not run:
        raise LabLexException(
            code="NOT_FOUND",
            message="Evaluation run not found.",
            status_code=404
        )
        
    pdf_bytes = generate_run_pdf(id, db)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=run_{id}_report.pdf"}
    )


# --- Manual Evidence Ingestion API ---

class EvidenceRecordMetadata(BaseModel):
    public_score: Optional[float] = None
    private_score: Optional[float] = None
    external_position_reference: Optional[int] = None
    evidence_package_id: Optional[str] = None
    evidence_returned_at: Optional[str] = None
    notes: Optional[str] = None
    attestation: Optional[str] = None
    file_references: Optional[List[str]] = None
    screenshot_references: Optional[List[str]] = None

class SampleEvidence(BaseModel):
    sample_id: str
    input_text: Optional[str] = None
    expected_output: Optional[str] = None
    output_text: Optional[str] = None
    error_message: Optional[str] = None
    metrics: Dict[str, Any]
    status: str
    latency_ms: Optional[int] = None
    metadata: Optional[Dict[str, Any]] = None

class EvidenceRecordRequest(BaseModel):
    metrics_summary: Dict[str, float]
    evidence_metadata: Optional[EvidenceRecordMetadata] = None
    samples: Optional[List[SampleEvidence]] = None


@router.post("/runs/{id}/evidence", status_code=status.HTTP_200_OK)
async def record_run_evidence(
    id: str,
    payload: EvidenceRecordRequest,
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership)
):
    """
    Ingests manual evidence for a run in manual_external execution mode.
    """
    user_id, tenant_id, role = auth

    # 1. Fetch run and check tenant ownership
    run = db.query(ToolRun).filter(
        ToolRun.id == id,
        ToolRun.tenant_id == tenant_id
    ).first()

    if not run:
        raise LabLexException(
            code="NOT_FOUND",
            message="Evaluation run not found.",
            status_code=404
        )

    # 2. Check if run has execution_mode == "manual_external"
    is_manual = False
    runspec = run.runspec
    if runspec:
        benchmark_snapshot = runspec.snapshots.get("benchmark") if runspec.snapshots else None
        if benchmark_snapshot:
            if benchmark_snapshot.get("execution_mode") == "manual_external":
                is_manual = True
        else:
            benchmark_ref = runspec.components.get("benchmark")
            if benchmark_ref:
                from src.models.evaluation import Manifest
                benchmark_manifest = db.query(Manifest).filter(
                    Manifest.tenant_id == tenant_id,
                    Manifest.kind == "benchmark",
                    (Manifest.id == benchmark_ref) | (Manifest.manifest_id == benchmark_ref)
                ).first()
                if benchmark_manifest and benchmark_manifest.content.get("execution_mode") == "manual_external":
                    is_manual = True

    if not is_manual:
        raise LabLexException(
            code="INVALID_STATE",
            message="Evidence recording is only allowed for manual_external runs.",
            status_code=400
        )

    # 3. Assert run status is PENDING_EVIDENCE
    if run.status != "PENDING_EVIDENCE":
        raise LabLexException(
            code="INVALID_STATE",
            message=f"Run must be in PENDING_EVIDENCE status, but current status is {run.status}.",
            status_code=400
        )

    # 4. Upload raw evidence package to MinIO or fallback local storage
    raw_payload = {
        "metrics_summary": payload.metrics_summary,
        "evidence_metadata": payload.evidence_metadata.model_dump() if payload.evidence_metadata else {},
        "samples": [s.model_dump() for s in payload.samples] if payload.samples else []
    }
    
    from src.core.tasks import upload_raw_to_minio, publish_progress
    storage_path = upload_raw_to_minio(tenant_id, run.id, raw_payload)

    # 5. Create RawResult
    raw_res = RawResult(
        id=str(uuid.uuid4()),
        tenant_id=tenant_id,
        run_id=run.id,
        storage_path=storage_path,
        storage_status="active",
        source_type="manual"
    )
    db.add(raw_res)
    db.commit()
    db.refresh(raw_res)

    # 6. Create NormalizedResult
    norm_res = NormalizedResult(
        id=str(uuid.uuid4()),
        tenant_id=tenant_id,
        run_id=run.id,
        raw_result_id=raw_res.id,
        normalization_status="completed",
        warnings=[],
        metrics_summary=payload.metrics_summary
    )
    db.add(norm_res)
    db.commit()
    db.refresh(norm_res)

    log_audit_event(
        db=db,
        tenant_id=tenant_id,
        actor_id=user_id,
        action="normalized_result_recorded",
        resource_type="normalized_result",
        resource_id=norm_res.id,
        details={
            "event_summary": "Normalized result recorded",
            "result_key": norm_res.result_key,
            "value_type": norm_res.value_type,
            "direction": norm_res.direction,
            "comparability_group": norm_res.comparability_group,
            "user_attested": bool(norm_res.user_attested),
            "normalization_warning": norm_res.normalization_warning,
            "has_source_evidence": bool(norm_res.source_evidence_record_id),
            "has_limitations_note": bool(norm_res.limitations_note),
        },
    )

    # 7. Create NormalizedSample records (if provided)
    if payload.samples:
        for s in payload.samples:
            sample_rec = NormalizedSample(
                id=str(uuid.uuid4()),
                tenant_id=tenant_id,
                normalized_result_id=norm_res.id,
                sample_id=s.sample_id,
                input_text=s.input_text,
                expected_output=s.expected_output,
                output_text=s.output_text,
                error_message=s.error_message,
                metrics=s.metrics,
                status=s.status,
                latency_ms=s.latency_ms,
                sample_metadata=s.metadata
            )
            db.add(sample_rec)
        db.commit()

    # 8. Transition status to completed
    run.status = "completed"
    db.commit()

    # 9. Publish completion progress event
    publish_progress(run.id, "completed", 100, "Evidence recorded successfully. Run completed.", payload.metrics_summary)

    # 10. Audit event logging
    has_files = False
    file_count = 0
    if payload.evidence_metadata:
        file_refs = payload.evidence_metadata.file_references or []
        scr_refs = payload.evidence_metadata.screenshot_references or []
        file_count = len(file_refs) + len(scr_refs)
        has_files = file_count > 0

    log_audit_event(
        db=db,
        tenant_id=tenant_id,
        actor_id=user_id,
        action="record_evidence",
        resource_type="run",
        resource_id=run.id,
        details={
            "run_id": run.id,
            "evidence_recorded": True,
            "has_files": has_files,
            "file_count": file_count
        }
    )

    return {
        "status": "success",
        "message": "Evidence received successfully.",
        "run_id": run.id,
        "run_status": run.status
    }
