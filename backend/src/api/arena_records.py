import uuid
from datetime import datetime
from typing import Any

from fastapi import APIRouter, Depends, Query, status
from pydantic import ValidationError
from sqlalchemy.orm import Session, joinedload

from src.core.arena_readiness import evaluate_arena_readiness
from src.core.database import get_db
from src.core.errors import LabLexException
from src.core.audit_logger import log_audit_event
from src.middleware.scoping import get_current_user_membership
from src.models.evaluation import ArenaRecord, EvidenceRequirement, ExpectedResultField
from src.schemas.arena_records import (
    ArenaReadinessRead,
    ArenaRecordCreate,
    ArenaRecordRead,
    ArenaRecordSummary,
    ArenaRecordUpdate,
)

router = APIRouter()


def _validation_error() -> LabLexException:
    return LabLexException(
        code="VALIDATION_ERROR",
        message="Arena record payload contains unsupported or invalid fields.",
        status_code=422,
    )


def _validate_create(payload: dict[str, Any]) -> ArenaRecordCreate:
    try:
        return ArenaRecordCreate.model_validate(payload)
    except ValidationError:
        raise _validation_error()


def _validate_update(payload: dict[str, Any]) -> ArenaRecordUpdate:
    try:
        return ArenaRecordUpdate.model_validate(payload)
    except ValidationError:
        raise _validation_error()


def _get_arena_or_404(db: Session, tenant_id: str, arena_id: str) -> ArenaRecord:
    arena = db.query(ArenaRecord).options(
        joinedload(ArenaRecord.evidence_requirements),
        joinedload(ArenaRecord.expected_result_fields),
    ).filter(
        ArenaRecord.id == arena_id,
        ArenaRecord.tenant_id == tenant_id,
    ).first()
    if not arena:
        raise LabLexException(
            code="NOT_FOUND",
            message="Arena record not found.",
            status_code=404,
        )
    return arena



def _log_arena_event(db: Session, tenant_id: str, user_id: str, action: str, arena: ArenaRecord) -> None:
    log_audit_event(
        db=db,
        tenant_id=tenant_id,
        actor_id=user_id,
        action=action,
        resource_type="arena_record",
        resource_id=arena.id,
        details={
            "event_summary": {
                "arena_record_created": "Arena Record created",
                "arena_record_updated": "Arena Record updated",
                "arena_record_archived": "Arena Record archived",
                "arena_readiness_reviewed": "Readiness Check reviewed",
            }[action],
            "arena_name": arena.name,
            "arena_type": arena.arena_type,
            "status": arena.status,
        },
    )
def _create_evidence_requirement(tenant_id: str, item) -> EvidenceRequirement:
    return EvidenceRequirement(
        id=str(uuid.uuid4()),
        tenant_id=tenant_id,
        **item.model_dump(),
    )


def _create_expected_result_field(tenant_id: str, item) -> ExpectedResultField:
    return ExpectedResultField(
        id=str(uuid.uuid4()),
        tenant_id=tenant_id,
        **item.model_dump(),
    )


def _arena_summary(arena: ArenaRecord) -> dict[str, Any]:
    return ArenaRecordSummary(
        id=arena.id,
        name=arena.name,
        arena_type=arena.arena_type,
        source_name=arena.source_name,
        source_reference=arena.source_reference,
        description=arena.description,
        visibility=arena.visibility,
        status=arena.status,
        created_at=arena.created_at,
        updated_at=arena.updated_at,
        archived_at=arena.archived_at,
    ).model_dump()


def _arena_read(arena: ArenaRecord) -> dict[str, Any]:
    return ArenaRecordRead(
        id=arena.id,
        name=arena.name,
        arena_type=arena.arena_type,
        source_name=arena.source_name,
        source_reference=arena.source_reference,
        description=arena.description,
        compatibility_notes=arena.compatibility_notes,
        governance_metadata=arena.governance_metadata,
        visibility=arena.visibility,
        status=arena.status,
        created_at=arena.created_at,
        updated_at=arena.updated_at,
        archived_at=arena.archived_at,
        evidence_requirements=[
            {
                "id": item.id,
                "arena_record_id": item.arena_record_id,
                "evidence_label": item.evidence_label,
                "evidence_type": item.evidence_type,
                "description": item.description,
                "required": item.required,
                "accepted_formats": item.accepted_formats,
                "source_reference_required": item.source_reference_required,
                "manual_evidence_mode": item.manual_evidence_mode,
                "example_source_note": item.example_source_note,
                "governance_note": item.governance_note,
                "sensitivity_label": item.sensitivity_label,
                "display_order": item.display_order,
                "created_at": item.created_at,
                "updated_at": item.updated_at,
            }
            for item in sorted(arena.evidence_requirements, key=lambda item: item.display_order)
        ],
        expected_result_fields=[
            {
                "id": item.id,
                "arena_record_id": item.arena_record_id,
                "field_label": item.field_label,
                "value_type": item.value_type,
                "required": item.required,
                "description": item.description,
                "metric_direction": item.metric_direction,
                "units": item.units,
                "comparability_group": item.comparability_group,
                "source_evidence_label": item.source_evidence_label,
                "display_priority": item.display_priority,
                "limitations_note": item.limitations_note,
                "created_at": item.created_at,
                "updated_at": item.updated_at,
            }
            for item in sorted(arena.expected_result_fields, key=lambda item: item.display_priority)
        ],
    ).model_dump()


@router.post("/arena-records", status_code=status.HTTP_201_CREATED)
async def create_arena_record(
    payload: dict[str, Any],
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership),
):
    user_id, tenant_id, role = auth
    data = _validate_create(payload)
    arena = ArenaRecord(
        id=str(uuid.uuid4()),
        tenant_id=tenant_id,
        name=data.name,
        arena_type=data.arena_type,
        source_name=data.source_name,
        source_reference=data.source_reference,
        description=data.description,
        compatibility_notes=data.compatibility_notes,
        governance_metadata=data.governance_metadata,
        visibility=data.visibility,
        status=data.status,
    )
    arena.evidence_requirements = [
        _create_evidence_requirement(tenant_id, item)
        for item in data.evidence_requirements
    ]
    arena.expected_result_fields = [
        _create_expected_result_field(tenant_id, item)
        for item in data.expected_result_fields
    ]
    db.add(arena)
    db.commit()
    db.refresh(arena)
    _log_arena_event(db, tenant_id, user_id, "arena_record_created", arena)
    return _arena_read(_get_arena_or_404(db, tenant_id, arena.id))


@router.get("/arena-records")
async def list_arena_records(
    status_filter: str | None = Query(None, alias="status"),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership),
):
    user_id, tenant_id, role = auth
    query = db.query(ArenaRecord).filter(ArenaRecord.tenant_id == tenant_id)
    if status_filter:
        query = query.filter(ArenaRecord.status == status_filter)
    query = query.order_by(ArenaRecord.created_at.desc())
    total_count = query.count()
    arenas = query.offset(skip).limit(limit).all()
    return {
        "items": [_arena_summary(arena) for arena in arenas],
        "total_count": total_count,
        "skip": skip,
        "limit": limit,
    }


@router.get("/arena-records/{arena_id}/readiness", response_model=ArenaReadinessRead)
async def get_arena_record_readiness(
    arena_id: str,
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership),
):
    user_id, tenant_id, role = auth
    arena = _get_arena_or_404(db, tenant_id, arena_id)
    readiness = evaluate_arena_readiness(arena)
    _log_arena_event(db, tenant_id, user_id, "arena_readiness_reviewed", arena)
    return readiness

@router.get("/arena-records/{arena_id}")
async def get_arena_record(
    arena_id: str,
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership),
):
    user_id, tenant_id, role = auth
    return _arena_read(_get_arena_or_404(db, tenant_id, arena_id))


@router.patch("/arena-records/{arena_id}")
async def update_arena_record(
    arena_id: str,
    payload: dict[str, Any],
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership),
):
    user_id, tenant_id, role = auth
    data = _validate_update(payload)
    arena = _get_arena_or_404(db, tenant_id, arena_id)
    update_fields = data.model_fields_set

    for field in (
        "name",
        "arena_type",
        "source_name",
        "source_reference",
        "description",
        "compatibility_notes",
        "governance_metadata",
        "visibility",
        "status",
    ):
        if field in update_fields:
            setattr(arena, field, getattr(data, field))

    if "evidence_requirements" in update_fields:
        arena.evidence_requirements = [
            _create_evidence_requirement(tenant_id, item)
            for item in (data.evidence_requirements or [])
        ]
    if "expected_result_fields" in update_fields:
        arena.expected_result_fields = [
            _create_expected_result_field(tenant_id, item)
            for item in (data.expected_result_fields or [])
        ]

    arena.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(arena)
    _log_arena_event(db, tenant_id, user_id, "arena_record_updated", arena)
    return _arena_read(_get_arena_or_404(db, tenant_id, arena.id))


@router.post("/arena-records/{arena_id}/archive")
async def archive_arena_record(
    arena_id: str,
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership),
):
    user_id, tenant_id, role = auth
    arena = _get_arena_or_404(db, tenant_id, arena_id)
    arena.status = "archived"
    arena.archived_at = datetime.utcnow()
    arena.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(arena)
    _log_arena_event(db, tenant_id, user_id, "arena_record_archived", arena)
    return _arena_read(_get_arena_or_404(db, tenant_id, arena.id))
