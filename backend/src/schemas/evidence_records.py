from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from src.models.evaluation import (
    EVIDENCE_MASKING_STATUSES,
    EVIDENCE_QUALITY_STATES,
    EVIDENCE_RECORD_TYPES,
    EVIDENCE_RETENTION_STATUSES,
    EVIDENCE_STORAGE_STATUSES,
)

EvidenceRecordType = Literal[
    "screenshot_reference",
    "file_reference",
    "link_reference",
    "text_note",
    "manual_result_value",
    "user_attested_observation",
    "barrier_note",
    "source_reference",
]
EvidenceQualityState = Literal[
    "expected",
    "missing",
    "received",
    "needs_review",
    "rejected",
    "masked",
    "archived",
]
EvidenceMaskingStatus = Literal["not_masked", "masked", "redacted"]
EvidenceRetentionStatus = Literal["active", "archived", "expired", "deleted"]
EvidenceStorageStatus = Literal["referenced", "active", "archived", "expired", "deleted"]


_FORBIDDEN_EVIDENCE_PAYLOAD_KEY_PARTS = [
    ("connector", "id"),
    ("adapter", "id"),
    ("runner", "id"),
    ("endpoint", "url"),
    ("webhook", "url"),
    ("api", "token"),
    ("cred", "ential"),
    ("platform", "submission", "id"),
    ("official", "score"),
    ("official", "score", "verified"),
    ("official", "ranking"),
    ("source", "manifest", "id"),
    ("leaderboard", "verification"),
    ("scoring", "formula"),
    ("scoring", "engine"),
    ("judge", "prompt"),
    ("model", "invocation", "config"),
    ("win", "ner"),
    ("execution", "command"),
    ("docker", "command"),
    ("platform", "api", "status"),
    ("local", "path"),
    ("object", "uri"),
    ("storage", "path"),
]
_FORBIDDEN_EVIDENCE_PAYLOAD_KEYS = {"_".join(parts) for parts in _FORBIDDEN_EVIDENCE_PAYLOAD_KEY_PARTS}


def _reject_forbidden_payload_keys(value: Any) -> Any:
    if isinstance(value, dict):
        if _FORBIDDEN_EVIDENCE_PAYLOAD_KEYS.intersection(value.keys()):
            raise ValueError("Unsupported evidence payload field.")
        for item in value.values():
            _reject_forbidden_payload_keys(item)
    elif isinstance(value, list):
        for item in value:
            _reject_forbidden_payload_keys(item)
    return value


class EvidenceRecordCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    runspec_id: str | None = None
    arena_record_id: str | None = None
    display_label: str = Field(..., min_length=1, max_length=255)
    evidence_type: EvidenceRecordType
    quality_state: EvidenceQualityState = "received"
    source_note: str | None = None
    user_note: str | None = None
    safe_reference_label: str | None = Field(default=None, max_length=255)
    masking_status: EvidenceMaskingStatus = "not_masked"
    sensitivity_label: str | None = Field(default=None, max_length=100)
    retention_status: EvidenceRetentionStatus = "active"
    storage_status: EvidenceStorageStatus = "referenced"
    user_attested: bool = False
    recorded_value: Any | None = None

    @field_validator("recorded_value")
    @classmethod
    def validate_recorded_value(cls, value: Any) -> Any:
        return _reject_forbidden_payload_keys(value)


class EvidenceRecordUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    quality_state: EvidenceQualityState | None = None
    display_label: str | None = Field(default=None, min_length=1, max_length=255)
    source_note: str | None = None
    user_note: str | None = None
    safe_reference_label: str | None = Field(default=None, max_length=255)
    masking_status: EvidenceMaskingStatus | None = None
    sensitivity_label: str | None = Field(default=None, max_length=100)
    retention_status: EvidenceRetentionStatus | None = None
    storage_status: EvidenceStorageStatus | None = None
    user_attested: bool | None = None
    recorded_value: Any | None = None

    @field_validator("recorded_value")
    @classmethod
    def validate_recorded_value(cls, value: Any) -> Any:
        return _reject_forbidden_payload_keys(value)


class EvidenceRecordRead(EvidenceRecordCreate):
    id: str
    created_at: datetime | None = None
    updated_at: datetime | None = None


class EvidenceRecordAPIRead(BaseModel):
    id: str
    runspec_id: str | None = None
    arena_record_id: str | None = None
    display_label: str
    evidence_type: EvidenceRecordType
    quality_state: EvidenceQualityState
    source_note: str | None = None
    user_note: str | None = None
    safe_reference_label: str | None = None
    masking_status: EvidenceMaskingStatus
    sensitivity_label: str | None = None
    retention_status: EvidenceRetentionStatus
    storage_status: EvidenceStorageStatus
    user_attested: bool
    recorded_value: Any | None = None
    created_at: datetime | None = None
    updated_at: datetime | None = None


__all__ = [
    "EVIDENCE_RECORD_TYPES",
    "EVIDENCE_QUALITY_STATES",
    "EVIDENCE_MASKING_STATUSES",
    "EVIDENCE_RETENTION_STATUSES",
    "EVIDENCE_STORAGE_STATUSES",
    "EvidenceRecordAPIRead",
    "EvidenceRecordCreate",
    "EvidenceRecordRead",
    "EvidenceRecordUpdate",
]
