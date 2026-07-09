import json
import os
import logging
import importlib
import redis
import boto3
import uuid
from botocore.client import Config
from datetime import datetime

from src.core.celery_app import celery_app
from src.core.config import settings
from src.core.database import SessionLocal
from src.core.normalizer import normalize_result_data
from src.models.evaluation import ToolRun, RawResult, NormalizedResult, NormalizedSample

logger = logging.getLogger(__name__)

# Redis Client for Pub/Sub progress events
import re

try:
    redis_client = redis.Redis.from_url(settings.REDIS_URL, decode_responses=True, socket_timeout=1.0)
except Exception as e:
    redis_client = None
    logger.warning(f"Could not connect to Redis for pub/sub: {e}")

def sanitize_log_message(msg: str) -> str:
    from src.core.masking import mask_string
    return mask_string(msg)

def publish_progress(run_id: str, status: str, progress_percentage: int, message: str, metrics_preview: dict = None):
    """
    Publishes real-time progress events to a Redis Pub/Sub channel and persists them in the DB.
    """
    message = sanitize_log_message(message)
    payload = {
        "run_id": run_id,
        "status": status,
        "progress": progress_percentage,
        "message": message,
        "metrics_preview": metrics_preview or {},
        "timestamp": datetime.utcnow().isoformat()
    }
    
    # Persist to database for SSE replay
    from src.models.evaluation import RunEvent
    db = SessionLocal()
    try:
        event_record = RunEvent(
            run_id=run_id,
            event_type="message",
            data=payload
        )
        db.add(event_record)
        db.commit()
    except Exception as e:
        logger.error(f"Error saving run event to database: {e}")
    finally:
        db.close()

    if not redis_client:
        return
    try:
        redis_client.publish(f"run_events:{run_id}", json.dumps(payload))
    except Exception as e:
        logger.error(f"Error publishing Redis event: {e}")

def upload_raw_to_minio(tenant_id: str, run_id: str, content: dict) -> str:
    """
    Uploads raw adapter outputs to MinIO.
    Falls back to local file storage if MinIO is offline.
    """
    bucket = settings.MINIO_BUCKET_NAME
    key = f"{tenant_id}/runs/{run_id}/raw_result.json"
    content_str = json.dumps(content, indent=2)
    
    try:
        s3 = boto3.client(
            "s3",
            endpoint_url=f"http://{settings.MINIO_ENDPOINT}",
            aws_access_key_id=settings.MINIO_ACCESS_KEY,
            aws_secret_access_key=settings.MINIO_SECRET_KEY,
            config=Config(signature_version="s3v4"),
            region_name="us-east-1"
        )
        # Ensure bucket exists
        try:
            s3.head_bucket(Bucket=bucket)
        except Exception:
            s3.create_bucket(Bucket=bucket)
            
        s3.put_object(
            Bucket=bucket,
            Key=key,
            Body=content_str,
            ContentType="application/json"
        )
        return f"minio://{bucket}/{key}"
    except Exception as e:
        logger.warning(f"MinIO storage failed, falling back to local file system. Error: {e}")
        # Local fallback directory inside workspace
        fallback_dir = os.path.realpath(os.path.join(os.path.dirname(__file__), "..", "..", "temp_storage", tenant_id))
        os.makedirs(fallback_dir, exist_ok=True)
        fallback_path = os.path.join(fallback_dir, f"{run_id}_raw.json")
        with open(fallback_path, "w", encoding="utf-8") as f:
            f.write(content_str)
        return f"local://{fallback_path}"

ADAPTER_ALLOWLIST = {
    "mock": "src.adapters.mock_adapter.MockAdapter",
    "cli": "src.adapters.cli_adapter.CliAdapter",
    "http": "src.adapters.http_adapter.HttpAdapter",
    "docker": "src.adapters.docker_adapter.DockerAdapter",
    "webhook": "src.adapters.webhook_adapter.WebhookAdapter",
}


def legacy_internal_execution_enabled() -> bool:
    return bool(getattr(settings, "ENABLE_LEGACY_INTERNAL_EXECUTION", False))


def mark_legacy_execution_blocked(db, run: ToolRun, run_id: str) -> None:
    run.status = "failed"
    run.error_message = "Legacy internal execution is disabled in the production control-plane flow."
    db.commit()
    publish_progress(run_id, "failed", 100, run.error_message, {})


def load_adapter_class(adapter_type: str):
    """
    Resolves adapter class only from the server-side allowlist.
    """
    clean_type = str(adapter_type).lower().replace("adapter", "")
    if clean_type not in ADAPTER_ALLOWLIST:
        raise ValueError(f"Unallowed or unknown adapter type: {adapter_type}")
    
    class_path = ADAPTER_ALLOWLIST[clean_type]
    module_name, class_name = class_path.rsplit(".", 1)
    module = importlib.import_module(module_name)
    return getattr(module, class_name)()


@celery_app.task(name="src.core.tasks.run_evaluation_task")
def run_evaluation_task(run_id: str):
    """
    Background worker task running the evaluation workflow.
    """
    db = SessionLocal()
    try:
        run = db.query(ToolRun).filter(ToolRun.id == run_id).first()
        if not run:
            logger.error(f"ToolRun with ID {run_id} not found in database.")
            return
        if not legacy_internal_execution_enabled():
            mark_legacy_execution_blocked(db, run, run_id)
            return

        runspec = run.runspec
        if not runspec or runspec.status != "locked":
            run.status = "failed"
            run.error_message = "Associated evaluation plan is not locked."
            db.commit()
            return
            
        # 1. Start execution
        run.status = "running"
        db.commit()
        
        publish_progress(run_id, "running", 10, "Initializing adapter execution...", {})
        
        # 2. Get frozen snapshots from locked RunSpec
        snapshots = runspec.snapshots or {}
        adapter_snapshot = snapshots.get("adapter")
        target_snapshot = snapshots.get("target")
        result_schema_snapshot = snapshots.get("result_schema")
        tool_snapshot = snapshots.get("external_tool") or {}
        tool_id = tool_snapshot.get("id") or runspec.components.get("external_tool") or "generic_tool"

        if not adapter_snapshot or not result_schema_snapshot:
            run.status = "failed"
            run.error_message = "Missing required locked plan records for this run."
            db.commit()
            publish_progress(run_id, "failed", 100, run.error_message, {})
            return

        # Check circuit breaker
        from src.core.circuit_breaker import CircuitBreaker
        try:
            CircuitBreaker.check_circuit(tool_id)
        except Exception as cb_err:
            run.status = "failed"
            run.error_message = f"Circuit breaker blocked execution: {str(cb_err)}"
            db.commit()
            publish_progress(run_id, "failed", 100, run.error_message, {})
            return
            
        adapter_type = adapter_snapshot.get("type") or adapter_snapshot.get("name")
        if not adapter_type and adapter_snapshot.get("class_path"):
            adapter_type = adapter_snapshot.get("class_path").rsplit(".", 1)[-1].lower().replace("adapter", "")

        # Handle Webhook Adapter (passive mode)
        if "webhook" in str(adapter_type).lower():
            run.status = "running"
            db.commit()
            publish_progress(run_id, "running", 50, "Awaiting external webhook callback...", {})
            return
        
        publish_progress(run_id, "running", 30, f"Loading adapter type: {adapter_type}...", {})
        
        # 3. Instantiate and run adapter
        try:
            adapter = load_adapter_class(adapter_type)
            publish_progress(run_id, "running", 50, "Executing adapter processes...", {})
            
            # Execute adapter (runs MockAdapter, CliAdapter or HttpAdapter)
            raw_output = adapter.execute(
                runspec_snapshot={"components": runspec.components, "snapshots": snapshots},
                target_snapshot=target_snapshot or {}
            )
            
            # Record success in the circuit breaker
            CircuitBreaker.record_success(tool_id)
            
        except Exception as e:
            # Record failure in the circuit breaker
            CircuitBreaker.record_failure(tool_id)
            run.status = "failed"
            run.error_message = f"Adapter execution failed: {str(e)}"
            db.commit()
            publish_progress(run_id, "failed", 100, run.error_message, {})
            return
            
        # 4. Upload raw outputs to MinIO (or fallback)
        publish_progress(run_id, "running", 70, "Capturing and saving raw outputs...", {})
        storage_path = upload_raw_to_minio(run.tenant_id, run_id, raw_output)
        
        # Save RawResult record
        raw_res = RawResult(
            id=str(uuid.uuid4()) if hasattr(uuid, "uuid4") else os.urandom(16).hex(),
            tenant_id=run.tenant_id,
            run_id=run_id,
            storage_path=storage_path,
            storage_status="active",
            source_type="adapter"
        )
        db.add(raw_res)
        db.commit()
        db.refresh(raw_res)
        
        # 5. Normalization using JSONPath rules
        publish_progress(run_id, "running", 85, "Normalizing raw outputs into metrics...", {})
        try:
            normalized_samples, metrics_summary = normalize_result_data(raw_output, result_schema_snapshot)
            
            # Save NormalizedResult record
            norm_res = NormalizedResult(
                tenant_id=run.tenant_id,
                run_id=run_id,
                raw_result_id=raw_res.id,
                normalization_status="completed",
                warnings=[],
                metrics_summary=metrics_summary
            )
            db.add(norm_res)
            db.commit()
            db.refresh(norm_res)
            
            # Save NormalizedSample records
            for sample in normalized_samples:
                db_sample = NormalizedSample(
                    tenant_id=run.tenant_id,
                    normalized_result_id=norm_res.id,
                    sample_id=sample["sample_id"],
                    input_text=sample["input_text"],
                    expected_output=sample["expected_output"],
                    output_text=sample["output_text"],
                    error_message=sample["error_message"],
                    raw_sample_ref=sample["raw_sample_ref"],
                    metrics=sample["metrics"],
                    status=sample["status"],
                    latency_ms=sample["latency_ms"],
                    sample_metadata=sample.get("metadata")
                )
                db.add(db_sample)
                
            run.status = "completed"
            db.commit()
            
            publish_progress(run_id, "completed", 100, "Run completed successfully.", metrics_summary)
            
        except Exception as norm_err:
            run.status = "normalization_failed"
            run.error_message = f"Normalization failed: {str(norm_err)}"
            db.commit()
            
            # Save failing NormalizedResult record
            norm_res = NormalizedResult(
                tenant_id=run.tenant_id,
                run_id=run_id,
                raw_result_id=raw_res.id,
                normalization_status="failed",
                warnings=[str(norm_err)],
                metrics_summary={}
            )
            db.add(norm_res)
            db.commit()
            
            publish_progress(run_id, "normalization_failed", 100, run.error_message, {})
            
    except Exception as general_err:
        logger.error(f"General error in evaluation Celery task: {general_err}")
        try:
            run.status = "failed"
            run.error_message = f"Internal execution system error: {str(general_err)}"
            db.commit()
            publish_progress(run_id, "failed", 100, run.error_message, {})
        except Exception:
            pass
    finally:
        if run and run.batch_id:
            _update_batch_status(db, run.batch_id)
        db.close()

def _update_batch_status(db, batch_id: str):
    try:
        if not batch_id:
            return
        from src.models.evaluation import Batch
        batch = db.query(Batch).filter(Batch.id == batch_id).first()
        if batch:
            runs_in_batch = db.query(ToolRun).filter(ToolRun.batch_id == batch_id).all()
            completed_count = sum(1 for r in runs_in_batch if r.status == "completed")
            failed_count = sum(1 for r in runs_in_batch if r.status in ("failed", "normalization_failed"))
            
            batch.completed_runs = completed_count
            batch.failed_runs = failed_count
            
            total_finished = completed_count + failed_count
            if total_finished >= batch.total_runs:
                if failed_count == 0:
                    batch.status = "completed"
                elif completed_count == 0:
                    batch.status = "failed"
                else:
                    batch.status = "partial_failure"
            else:
                batch.status = "running"
            db.commit()
    except Exception as batch_err:
        logger.error(f"Error updating batch status in tasks: {batch_err}")

@celery_app.task(name="src.core.tasks.process_webhook_result_task")
def process_webhook_result_task(run_id: str, payload: dict):
    """
    Asynchronous processor for passive webhook runs.
    """
    db = SessionLocal()
    run = None
    try:
        run = db.query(ToolRun).filter(ToolRun.id == run_id).first()
        if not run:
            logger.error(f"ToolRun with ID {run_id} not found in database for webhook.")
            return

        tool_snap = run.runspec.snapshots.get("external_tool", {}) if run.runspec else {}
        tool_id = tool_snap.get("id") or run.runspec.components.get("external_tool") if run.runspec else "generic_tool"

        raw_output = payload.get("raw_results") or payload.get("results")
        if not raw_output:
            from src.core.circuit_breaker import CircuitBreaker
            CircuitBreaker.record_failure(tool_id)
            run.status = "failed"
            run.error_message = "Webhook payload missing 'raw_results' or 'results'."
            db.commit()
            publish_progress(run_id, "failed", 100, run.error_message, {})
            return

        # 1. Upload raw outputs to MinIO
        publish_progress(run_id, "running", 70, "Capturing and saving raw outputs from webhook...", {})
        storage_path = upload_raw_to_minio(run.tenant_id, run_id, raw_output)

        # Save RawResult record
        from src.models.evaluation import RawResult, NormalizedResult, NormalizedSample
        import uuid
        raw_res = RawResult(
            id=str(uuid.uuid4()),
            tenant_id=run.tenant_id,
            run_id=run_id,
            storage_path=storage_path,
            storage_status="active",
            source_type="webhook"
        )
        db.add(raw_res)
        db.commit()

        # 2. Normalization
        publish_progress(run_id, "running", 85, "Normalizing webhook raw outputs into metrics...", {})
        result_schema_snapshot = run.runspec.snapshots.get("result_schema") if run.runspec else {}
        
        try:
            normalized_samples, metrics_summary = normalize_result_data(raw_output, result_schema_snapshot)
            
            # Save NormalizedResult record
            norm_res = NormalizedResult(
                tenant_id=run.tenant_id,
                run_id=run_id,
                raw_result_id=raw_res.id,
                normalization_status="completed",
                warnings=[],
                metrics_summary=metrics_summary
            )
            db.add(norm_res)
            db.commit()
            db.refresh(norm_res)
            
            # Save NormalizedSample records
            for sample in normalized_samples:
                db_sample = NormalizedSample(
                    tenant_id=run.tenant_id,
                    normalized_result_id=norm_res.id,
                    sample_id=sample["sample_id"],
                    input_text=sample["input_text"],
                    expected_output=sample["expected_output"],
                    output_text=sample["output_text"],
                    error_message=sample["error_message"],
                    raw_sample_ref=sample["raw_sample_ref"],
                    metrics=sample["metrics"],
                    status=sample["status"],
                    latency_ms=sample["latency_ms"],
                    sample_metadata=sample.get("metadata")
                )
                db.add(db_sample)
                
            run.status = "completed"
            db.commit()
            
            from src.core.circuit_breaker import CircuitBreaker
            CircuitBreaker.record_success(tool_id)
            publish_progress(run_id, "completed", 100, "Webhook run completed successfully.", metrics_summary)
            
        except Exception as norm_err:
            run.status = "normalization_failed"
            run.error_message = f"Normalization failed: {str(norm_err)}"
            db.commit()
            
            # Save failing NormalizedResult record
            norm_res = NormalizedResult(
                tenant_id=run.tenant_id,
                run_id=run_id,
                raw_result_id=raw_res.id,
                normalization_status="failed",
                warnings=[str(norm_err)],
                metrics_summary={}
            )
            db.add(norm_res)
            db.commit()
            
            from src.core.circuit_breaker import CircuitBreaker
            CircuitBreaker.record_failure(tool_id)
            publish_progress(run_id, "normalization_failed", 100, run.error_message, {})

    except Exception as general_err:
        logger.error(f"General error in webhook Celery task: {general_err}")
    finally:
        if run and run.batch_id:
            _update_batch_status(db, run.batch_id)
        db.close()

@celery_app.task(name="src.core.tasks.daily_retention_cleanup_task")
def daily_retention_cleanup_task():
    """
    Daily background worker cleanup task to enforce data retention policies.
    """
    from src.core.database import SessionLocal
    from src.core.retention import enforce_retention_policies
    db = SessionLocal()
    try:
        enforce_retention_policies(db)
    except Exception as e:
        logger.error(f"Error running daily retention cleanup task: {e}")
    finally:
        db.close()
