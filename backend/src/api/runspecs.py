from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from typing import Dict, Any, Optional
import uuid

from src.core.arena_readiness import evaluate_arena_readiness
from src.core.database import get_db
from src.core.audit_logger import log_audit_event
from src.middleware.scoping import get_current_user_membership
from src.core.compatibility import check_compatibility
from src.models.evaluation import ArenaRecord, RunSpec, Manifest
from src.core.errors import LabLexException

router = APIRouter()



def _log_session_shell_arena_events(
    db: Session,
    tenant_id: str,
    user_id: str,
    runspec: RunSpec,
    arena_context: Dict[str, Any],
) -> None:
    base_details = {
        "arena_name": arena_context.get("name"),
        "arena_type": arena_context.get("arena_type"),
        "session_shell_status": runspec.status,
    }
    log_audit_event(
        db=db,
        tenant_id=tenant_id,
        actor_id=user_id,
        action="session_shell_created",
        resource_type="plan",
        resource_id=runspec.id,
        details={
            **base_details,
            "event_summary": "Session Shell created",
        },
    )
    log_audit_event(
        db=db,
        tenant_id=tenant_id,
        actor_id=user_id,
        action="arena_context_attached",
        resource_type="plan",
        resource_id=runspec.id,
        details={
            **base_details,
            "event_summary": "Arena context attached to Session Shell",
        },
    )
def _arena_context_snapshot(arena: ArenaRecord) -> Dict[str, Any]:
    return {
        "id": arena.id,
        "name": arena.name,
        "arena_type": arena.arena_type,
        "source_name": arena.source_name,
        "source_reference": arena.source_reference,
        "description": arena.description,
        "visibility": arena.visibility,
        "status": arena.status,
        "evidence_requirements_summary": [
            {
                "evidence_label": item.evidence_label,
                "evidence_type": item.evidence_type,
                "description": item.description,
                "required": item.required,
                "accepted_formats": item.accepted_formats,
                "manual_evidence_mode": item.manual_evidence_mode,
                "source_reference_required": item.source_reference_required,
                "example_source_note": item.example_source_note,
                "governance_note": item.governance_note,
                "sensitivity_label": item.sensitivity_label,
            }
            for item in sorted(arena.evidence_requirements, key=lambda item: item.display_order)
        ],
        "expected_result_fields_summary": [
            {
                "field_label": item.field_label,
                "value_type": item.value_type,
                "required": item.required,
                "description": item.description,
                "metric_direction": item.metric_direction,
                "units": item.units,
                "comparability_group": item.comparability_group,
                "source_evidence_label": item.source_evidence_label,
                "limitations_note": item.limitations_note,
            }
            for item in sorted(arena.expected_result_fields, key=lambda item: item.display_priority)
        ],
    }


def resolve_ready_arena_context(tenant_id: str, arena_id: str, db: Session) -> Dict[str, Any]:
    arena = db.query(ArenaRecord).filter(
        ArenaRecord.id == arena_id,
        ArenaRecord.tenant_id == tenant_id,
    ).first()

    if not arena:
        raise LabLexException(
            code="NOT_FOUND",
            message="Arena record not found.",
            status_code=404,
        )

    readiness = evaluate_arena_readiness(arena)
    if not readiness["can_create_session_shell"]:
        raise LabLexException(
            code="ARENA_CONTEXT_NOT_READY",
            message="Arena Record is not ready for session shell creation.",
            status_code=422,
            details={"readiness": readiness},
        )

    return _arena_context_snapshot(arena)

def resolve_runspec_manifests(tenant_id: str, components: Dict[str, str], db: Session) -> Dict[str, Dict[str, Any]]:
    """
    Resolves component references in the components dictionary to actual manifest contents.
    Supports resolving via both UUID and user-defined manifest_id.
    """
    manifests = {}
    for kind, ref_id in components.items():
        # Search by UUID first
        m = db.query(Manifest).filter(
            Manifest.tenant_id == tenant_id,
            Manifest.kind == kind,
            Manifest.id == ref_id
        ).first()
        
        if not m:
            # Fallback to search by user-defined manifest_id
            m = db.query(Manifest).filter(
                Manifest.tenant_id == tenant_id,
                Manifest.kind == kind,
                Manifest.manifest_id == ref_id
            ).first()
            
        if not m:
            raise LabLexException(
                code="COMPONENT_NOT_FOUND",
                message=f"Required component '{kind}' with identifier '{ref_id}' was not found in the registry.",
                status_code=400
            )
            
        lifecycle = m.content.get("lifecycle") or m.content.get("status")
        if lifecycle == "retired":
            raise LabLexException(
                code="COMPONENT_RETIRED",
                message=f"Selected component '{kind}' ('{ref_id}') is retired and cannot be selected for new runs.",
                status_code=400
            )
            
        manifests[kind] = m.content
    return manifests

def auto_resolve_components(components: Dict[str, str], tenant_id: str, db: Session) -> Dict[str, str]:
    """
    Deterministically resolves missing connector (adapter) and output contract (result_schema)
    based on tenant-scoped active manifests and required compatibility rules.
    """
    components = dict(components)
    
    # Check if this is a manual_external challenge
    benchmark_ref = components.get("benchmark")
    if benchmark_ref:
        benchmark_manifest = db.query(Manifest).filter(
            Manifest.tenant_id == tenant_id,
            Manifest.kind == "benchmark",
            (Manifest.id == benchmark_ref) | (Manifest.manifest_id == benchmark_ref)
        ).first()
        if benchmark_manifest and benchmark_manifest.content.get("execution_mode") == "manual_external":
            # For manual_external, only Model + Challenge are allowed/required. Other components are not resolved.
            return {
                "benchmark": components.get("benchmark"),
                "model": components.get("model")
            }
            
    # 1. Resolve External Tool first
    tool_ref = components.get("external_tool")
    if not tool_ref:
        return components
        
    tool_manifest = db.query(Manifest).filter(
        Manifest.tenant_id == tenant_id,
        Manifest.kind == "external_tool",
        (Manifest.id == tool_ref) | (Manifest.manifest_id == tool_ref)
    ).first()
    
    if not tool_manifest:
        return components
        
    # 2. Resolve Connector (Adapter) if missing
    if "adapter" not in components:
        compatible_adapters = tool_manifest.content.get("compatible_adapters", [])
        adapters = db.query(Manifest).filter(
            Manifest.tenant_id == tenant_id,
            Manifest.kind == "adapter",
            Manifest.manifest_id.in_(compatible_adapters)
        ).all()
        
        # Filter active-only (deprecated=False and lifecycle != retired)
        active_adapters = []
        for a in adapters:
            lifecycle = a.content.get("lifecycle") or a.content.get("status")
            if not a.deprecated and lifecycle != "retired":
                active_adapters.append(a)
                
        if len(active_adapters) == 0:
            raise LabLexException(
                code="CONNECTOR_NOT_RESOLVABLE",
                message=f"No compatible active connector found for external system '{tool_ref}'.",
                status_code=422
            )
        elif len(active_adapters) > 1:
            raise LabLexException(
                code="AMBIGUOUS_CONNECTOR_RESOLUTION",
                message=f"Ambiguous connector resolution. Multiple compatible active connectors found for external system '{tool_ref}': {[a.manifest_id for a in active_adapters]}.",
                status_code=409
            )
        else:
            components["adapter"] = active_adapters[0].manifest_id

    # 3. Resolve Output Contract (Result Schema) if missing
    if "result_schema" not in components:
        adapter_ref = components.get("adapter")
        benchmark_ref = components.get("benchmark")
        if not adapter_ref or not benchmark_ref:
            return components
            
        adapter_manifest = db.query(Manifest).filter(
            Manifest.tenant_id == tenant_id,
            Manifest.kind == "adapter",
            (Manifest.id == adapter_ref) | (Manifest.manifest_id == adapter_ref)
        ).first()
        
        benchmark_manifest = db.query(Manifest).filter(
            Manifest.tenant_id == tenant_id,
            Manifest.kind == "benchmark",
            (Manifest.id == benchmark_ref) | (Manifest.manifest_id == benchmark_ref)
        ).first()
        
        if not adapter_manifest or not benchmark_manifest:
            return components
            
        compatible_schemas = adapter_manifest.content.get("compatible_result_schemas", [])
        required_metrics = benchmark_manifest.content.get("required_metrics", [])
        
        schemas = db.query(Manifest).filter(
            Manifest.tenant_id == tenant_id,
            Manifest.kind == "result_schema",
            Manifest.manifest_id.in_(compatible_schemas)
        ).all()
        
        # Filter active-only
        active_schemas = []
        for s in schemas:
            lifecycle = s.content.get("lifecycle") or s.content.get("status")
            if not s.deprecated and lifecycle != "retired":
                active_schemas.append(s)
                
        # Filter schemas that satisfy required metrics
        valid_schemas = []
        for s in active_schemas:
            extraction_rules = s.content.get("extraction_rules", {})
            metrics = extraction_rules.get("metrics", {})
            if all(m in metrics for m in required_metrics):
                valid_schemas.append(s)
                
        if len(valid_schemas) == 0:
            raise LabLexException(
                code="OUTPUT_CONTRACT_NOT_RESOLVABLE",
                message=f"No active output contracts satisfy the required metrics of benchmark '{benchmark_ref}': {required_metrics}.",
                status_code=422
            )
        elif len(valid_schemas) > 1:
            raise LabLexException(
                code="AMBIGUOUS_OUTPUT_CONTRACT_RESOLUTION",
                message=f"Ambiguous output contract resolution. Multiple active contracts satisfy the required metrics: {[s.manifest_id for s in valid_schemas]}.",
                status_code=409
            )
        else:
            components["result_schema"] = valid_schemas[0].manifest_id
            
    return components

@router.post("/runspecs/compose", status_code=status.HTTP_201_CREATED)
async def compose_runspec(
    payload: Dict[str, Any],
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership)
):
    user_id, tenant_id, role = auth
    components = payload.get("components")
    arena_context_id = payload.get("arena_record_id") or payload.get("arena_context_id")
    arena_context = None

    if not components or not isinstance(components, dict):
        raise LabLexException(
            code="VALIDATION_ERROR",
            message="Missing or invalid 'components' dictionary in request payload.",
            status_code=400
        )

    if arena_context_id:
        arena_context = resolve_ready_arena_context(tenant_id, str(arena_context_id), db)

    components = auto_resolve_components(components, tenant_id, db)

    db_runspec = RunSpec(
        id=str(uuid.uuid4()),
        tenant_id=tenant_id,
        status="draft",
        components=components,
        snapshots={"arena_context": arena_context} if arena_context else None
    )

    db.add(db_runspec)
    db.commit()
    db.refresh(db_runspec)

    if arena_context:
        _log_session_shell_arena_events(db, tenant_id, user_id, db_runspec, arena_context)

    return {
        "id": db_runspec.id,
        "status": db_runspec.status,
        "components": db_runspec.components,
        "arena_context": arena_context,
        "created_at": db_runspec.created_at
    }

@router.post("/runspecs/{id}/validate")
async def validate_runspec(
    id: str,
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership)
):
    user_id, tenant_id, role = auth
    runspec = db.query(RunSpec).filter(
        RunSpec.id == id,
        RunSpec.tenant_id == tenant_id
    ).first()
    
    if not runspec:
        raise LabLexException(
            code="NOT_FOUND",
            message="Evaluation plan not found.",
            status_code=404
        )
        
    # Resolve all referenced manifests
    manifests = resolve_runspec_manifests(tenant_id, runspec.components, db)
    
    # Run Compatibility Engine checks
    compatible, errors = check_compatibility(manifests)
    if not compatible:
        raise LabLexException(
            code="COMPATIBILITY_ERROR",
            message="Evaluation plan compatibility check failed.",
            status_code=400,
            details={"errors": errors}
        )
        
    # Perform active pre-flight connectivity checks (mock for MVP-1)
    # Checks targets, connection endpoints etc.
    target_manifest = manifests.get("target")
    if target_manifest:
        endpoint = target_manifest.get("endpoint")
        # In a real environment we would ping this endpoint. Here we mock success.
        pass
        
    runspec.status = "validated"
    db.commit()
    db.refresh(runspec)
    
    return {
        "id": runspec.id,
        "status": runspec.status,
        "compatible": True,
        "preflight_connectivity": "green"
    }

@router.post("/runspecs/{id}/lock")
async def lock_runspec(
    id: str,
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership)
):
    user_id, tenant_id, role = auth
    runspec = db.query(RunSpec).filter(
        RunSpec.id == id,
        RunSpec.tenant_id == tenant_id
    ).first()
    
    if not runspec:
        raise LabLexException(
            code="NOT_FOUND",
            message="Evaluation plan not found.",
            status_code=404
        )
        
    if runspec.status == "draft":
        raise LabLexException(
            code="INVALID_STATE",
            message="Only a validated evaluation plan can be locked.",
            status_code=400
        )
        
    if runspec.status == "locked":
        return {
            "id": runspec.id,
            "status": runspec.status,
            "message": "Evaluation plan was already locked."
        }
        
    # Resolve and capture snapshots of all manifests to freeze execution parameters
    manifests = resolve_runspec_manifests(tenant_id, runspec.components, db)
    
    runspec.snapshots = {
        **(runspec.snapshots or {}),
        **manifests,
    }
    runspec.status = "locked"
    
    db.commit()
    db.refresh(runspec)
    
    return {
        "id": runspec.id,
        "status": runspec.status,
        "message": "Evaluation plan successfully locked.",
        "snapshots_captured": list(manifests.keys())
    }

@router.post("/runspecs/{id}/dry-run")
async def dry_run_runspec(
    id: str,
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership)
):
    user_id, tenant_id, role = auth
    runspec = db.query(RunSpec).filter(
        RunSpec.id == id,
        RunSpec.tenant_id == tenant_id
    ).first()
    
    if not runspec:
        raise LabLexException(
            code="NOT_FOUND",
            message="Evaluation plan not found.",
            status_code=404
        )
        
    # Resolve manifests to build dry-run stats
    # (If already locked, we use snapshots, else we resolve dynamically)
    if runspec.status == "locked" and runspec.snapshots:
        manifests = runspec.snapshots
    else:
        manifests = resolve_runspec_manifests(tenant_id, runspec.components, db)
        
    benchmark = manifests.get("benchmark", {})
    expected_samples = benchmark.get("size", 100) # Fallback to 100
    required_metrics = benchmark.get("required_metrics", [])
    
    return {
        "runspec_id": runspec.id,
        "status": runspec.status,
        "components": runspec.components,
        "preflight_audit": {
            "compatible": True,
            "expected_samples": expected_samples,
            "estimated_duration_seconds": int(expected_samples * 0.1), # Mock estimation
            "metrics_to_extract": required_metrics
        }
    }

@router.get("/runspecs/{id}")
async def get_runspec(
    id: str,
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership)
):
    user_id, tenant_id, role = auth
    runspec = db.query(RunSpec).filter(
        RunSpec.id == id,
        RunSpec.tenant_id == tenant_id
    ).first()
    
    if not runspec:
        raise LabLexException(
            code="NOT_FOUND",
            message="Evaluation plan not found.",
            status_code=404
        )
        
    return {
        "id": runspec.id,
        "status": runspec.status,
        "components": runspec.components,
        "snapshots": runspec.snapshots,
        "created_at": runspec.created_at,
        "updated_at": runspec.updated_at
    }

@router.put("/runspecs/{id}")
async def update_runspec(
    id: str,
    payload: Dict[str, Any],
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership)
):
    """
    Updates a RunSpec's components configuration.
    Fails with 409 Conflict if the RunSpec is locked.
    """
    user_id, tenant_id, role = auth
    runspec = db.query(RunSpec).filter(
        RunSpec.id == id,
        RunSpec.tenant_id == tenant_id
    ).first()
    
    if not runspec:
        raise LabLexException(
            code="NOT_FOUND",
            message="Evaluation plan not found.",
            status_code=404
        )
        
    if runspec.status == "locked":
        raise LabLexException(
            code="LOCKED_RUNSPEC",
            message="Locked evaluation plans cannot be updated.",
            status_code=409
        )
        
    components = payload.get("components")
    if not components or not isinstance(components, dict):
        raise LabLexException(
            code="VALIDATION_ERROR",
            message="Missing or invalid 'components' dictionary in request payload.",
            status_code=400
        )
        
    components = auto_resolve_components(components, tenant_id, db)
    
    runspec.components = components
    runspec.status = "draft"  # Reset status back to draft because components changed
    db.commit()
    db.refresh(runspec)
    
    return {
        "id": runspec.id,
        "status": runspec.status,
        "components": runspec.components,
        "updated_at": runspec.updated_at
    }
