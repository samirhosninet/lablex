import uuid
from datetime import datetime
from typing import Any

from fastapi import APIRouter, Depends, Query, status
from pydantic import ValidationError
from sqlalchemy.orm import Session

from src.core.audit_logger import log_audit_event
from src.core.database import get_db
from src.core.errors import LabLexException
from src.middleware.scoping import get_current_user_membership
from src.models.evaluation import ArenaRecord, EvidenceRecord, RunSpec
from src.schemas.evidence_records import (
    EvidenceRecordAPIRead,
    EvidenceRecordCreate,
    EvidenceRecordUpdate,
)

router = APIRouter()


def _validation_error() -> LabLexException:
    return LabLexException(
        code="VALIDATION_ERROR",
        message="Evidence record payload contains unsupported or invalid fields.",
        status_code=422,
    )


def _validate_create(payload: dict[str, Any]) -> EvidenceRecordCreate:
    try:
        return EvidenceRecordCreate.model_validate(payload)
    except ValidationError:
        raise _validation_error()


def _validate_update(payload: dict[str, Any]) -> EvidenceRecordUpdate:
    try:
        return EvidenceRecordUpdate.model_validate(payload)
    except ValidationError:
        raise _validation_error()


def _not_found() -> LabLexException:
    return LabLexException(
        code="NOT_FOUND",
        message="Evidence record not found.",
        status_code=404,
    )


def _get_evidence_or_404(db: Session, tenant_id: str, evidence_id: str) -> EvidenceRecord:
    evidence = db.query(EvidenceRecord).filter(
        EvidenceRecord.id == evidence_id,
        EvidenceRecord.tenant_id == tenant_id,
    ).first()
    if not evidence:
        raise _not_found()
    return evidence


def _ensure_parent_refs_exist(db: Session, tenant_id: str, data: EvidenceRecordCreate) -> None:
    if data.runspec_id:
        runspec = db.query(RunSpec.id).filter(
            RunSpec.id == data.runspec_id,
            RunSpec.tenant_id == tenant_id,
        ).first()
        if not runspec:
            raise _not_found()

    if data.arena_record_id:
        arena = db.query(ArenaRecord.id).filter(
            ArenaRecord.id == data.arena_record_id,
            ArenaRecord.tenant_id == tenant_id,
        ).first()
        if not arena:
            raise _not_found()


def _evidence_read(evidence: EvidenceRecord) -> dict[str, Any]:
    return EvidenceRecordAPIRead(
        id=evidence.id,
        runspec_id=evidence.runspec_id,
        arena_record_id=evidence.arena_record_id,
        display_label=evidence.display_label,
        evidence_type=evidence.evidence_type,
        quality_state=evidence.quality_state,
        source_note=evidence.source_note,
        user_note=evidence.user_note,
        safe_reference_label=evidence.safe_reference_label,
        masking_status=evidence.masking_status,
        sensitivity_label=evidence.sensitivity_label,
        retention_status=evidence.retention_status,
        storage_status=evidence.storage_status,
        user_attested=evidence.user_attested,
        recorded_value=evidence.recorded_value,
        created_at=evidence.created_at,
        updated_at=evidence.updated_at,
    ).model_dump()


def _log_evidence_event(
    db: Session,
    tenant_id: str,
    user_id: str,
    action: str,
    evidence: EvidenceRecord,
) -> None:
    log_audit_event(
        db=db,
        tenant_id=tenant_id,
        actor_id=user_id,
        action=action,
        resource_type="evidence_record",
        resource_id=evidence.id,
        details={
            "event_summary": {
                "evidence_record_created": "Evidence received",
                "evidence_record_updated": "Evidence updated",
                "evidence_record_rejected": "Evidence rejected",
                "evidence_record_masked": "Evidence masked",
                "evidence_record_archived": "Evidence archived",
            }[action],
            "evidence_type": evidence.evidence_type,
            "quality_state": evidence.quality_state,
            "masking_status": evidence.masking_status,
            "retention_status": evidence.retention_status,
            "storage_status": evidence.storage_status,
            "sensitivity_label": evidence.sensitivity_label,
            "user_attested": bool(evidence.user_attested),
            "safe_reference_label_present": bool(evidence.safe_reference_label),
            "has_recorded_value": evidence.recorded_value is not None,
        },
    )


@router.post("/evidence-records", status_code=status.HTTP_201_CREATED)
async def create_evidence_record(
    payload: dict[str, Any],
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership),
):
    user_id, tenant_id, role = auth
    data = _validate_create(payload)
    _ensure_parent_refs_exist(db, tenant_id, data)

    evidence = EvidenceRecord(
        id=str(uuid.uuid4()),
        tenant_id=tenant_id,
        **data.model_dump(),
    )
    db.add(evidence)
    db.commit()
    db.refresh(evidence)
    _log_evidence_event(db, tenant_id, user_id, "evidence_record_created", evidence)
    return _evidence_read(evidence)


@router.get("/evidence-records")
async def list_evidence_records(
    quality_state: str | None = None,
    evidence_type: str | None = None,
    runspec_id: str | None = None,
    arena_record_id: str | None = None,
    retention_status: str | None = None,
    storage_status: str | None = None,
    created_before: datetime | None = None,
    created_after: datetime | None = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership),
):
    user_id, tenant_id, role = auth
    query = db.query(EvidenceRecord).filter(EvidenceRecord.tenant_id == tenant_id)
    filters = {
        "quality_state": quality_state,
        "evidence_type": evidence_type,
        "runspec_id": runspec_id,
        "arena_record_id": arena_record_id,
        "retention_status": retention_status,
        "storage_status": storage_status,
    }
    for field, value in filters.items():
        if value is not None:
            query = query.filter(getattr(EvidenceRecord, field) == value)
    if created_before is not None:
        query = query.filter(EvidenceRecord.created_at < created_before)
    if created_after is not None:
        query = query.filter(EvidenceRecord.created_at > created_after)

    query = query.order_by(EvidenceRecord.created_at.desc())
    total_count = query.count()
    evidence_records = query.offset(skip).limit(limit).all()
    return {
        "items": [_evidence_read(evidence) for evidence in evidence_records],
        "total_count": total_count,
        "skip": skip,
        "limit": limit,
    }


@router.get("/evidence-records/{evidence_id}")
async def get_evidence_record(
    evidence_id: str,
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership),
):
    user_id, tenant_id, role = auth
    return _evidence_read(_get_evidence_or_404(db, tenant_id, evidence_id))


@router.patch("/evidence-records/{evidence_id}")
async def update_evidence_record(
    evidence_id: str,
    payload: dict[str, Any],
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership),
):
    user_id, tenant_id, role = auth
    data = _validate_update(payload)
    evidence = _get_evidence_or_404(db, tenant_id, evidence_id)

    for field in data.model_fields_set:
        setattr(evidence, field, getattr(data, field))

    evidence.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(evidence)
    _log_evidence_event(db, tenant_id, user_id, "evidence_record_updated", evidence)
    return _evidence_read(evidence)


@router.post("/evidence-records/{evidence_id}/archive")
async def archive_evidence_record(
    evidence_id: str,
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership),
):
    user_id, tenant_id, role = auth
    evidence = _get_evidence_or_404(db, tenant_id, evidence_id)
    evidence.quality_state = "archived"
    evidence.retention_status = "archived"
    evidence.storage_status = "archived"
    evidence.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(evidence)
    _log_evidence_event(db, tenant_id, user_id, "evidence_record_archived", evidence)
    return _evidence_read(evidence)


@router.post("/evidence-records/{evidence_id}/mask")
async def mask_evidence_record(
    evidence_id: str,
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership),
):
    user_id, tenant_id, role = auth
    evidence = _get_evidence_or_404(db, tenant_id, evidence_id)
    evidence.quality_state = "masked"
    evidence.masking_status = "masked"
    evidence.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(evidence)
    _log_evidence_event(db, tenant_id, user_id, "evidence_record_masked", evidence)
    return _evidence_read(evidence)


@router.post("/evidence-records/{evidence_id}/reject")
async def reject_evidence_record(
    evidence_id: str,
    db: Session = Depends(get_db),
    auth: tuple = Depends(get_current_user_membership),
):
    user_id, tenant_id, role = auth
    evidence = _get_evidence_or_404(db, tenant_id, evidence_id)
    evidence.quality_state = "rejected"
    evidence.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(evidence)
    _log_evidence_event(db, tenant_id, user_id, "evidence_record_rejected", evidence)
    return _evidence_read(evidence)
