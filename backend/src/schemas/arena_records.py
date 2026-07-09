from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

from src.models.evaluation import (
    ARENA_STATUSES,
    ARENA_TYPES,
    ARENA_VISIBILITIES,
    EVIDENCE_TYPES,
    EXPECTED_RESULT_VALUE_TYPES,
    METRIC_DIRECTIONS,
)

ArenaType = Literal[
    "competition",
    "benchmark",
    "game_interactive_arena",
    "external_tool_output",
    "human_review",
    "custom_arena",
    "manual_evidence_only",
]
ArenaStatus = Literal["draft", "incomplete", "ready", "archived"]
ArenaVisibility = Literal["private", "team", "organization", "archived"]
EvidenceType = Literal[
    "file_reference",
    "screenshot_reference",
    "external_link_reference",
    "manual_score_entry",
    "exported_tool_output_reference",
    "attestation_note",
    "reviewer_note",
    "text_note",
]
ExpectedResultValueType = Literal[
    "numeric",
    "text",
    "boolean",
    "categorical",
    "file_reference",
    "link_reference",
]
MetricDirection = Literal[
    "higher_is_better",
    "lower_is_better",
    "neutral",
    "not_comparable",
]


class EvidenceRequirementCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    evidence_label: str = Field(..., min_length=1, max_length=255)
    evidence_type: EvidenceType
    description: str | None = None
    required: bool = True
    accepted_formats: Any | None = None
    source_reference_required: bool = False
    manual_evidence_mode: bool = True
    example_source_note: str | None = None
    governance_note: str | None = None
    sensitivity_label: str | None = Field(default=None, max_length=100)
    display_order: int = 0


class EvidenceRequirementRead(EvidenceRequirementCreate):
    id: str
    arena_record_id: str
    created_at: datetime | None = None
    updated_at: datetime | None = None


class ExpectedResultFieldCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    field_label: str = Field(..., min_length=1, max_length=255)
    value_type: ExpectedResultValueType
    required: bool = True
    description: str | None = None
    metric_direction: MetricDirection = "not_comparable"
    units: str | None = Field(default=None, max_length=100)
    comparability_group: str | None = Field(default=None, max_length=100)
    source_evidence_label: str | None = Field(default=None, max_length=255)
    display_priority: int = 0
    limitations_note: str | None = None


class ExpectedResultFieldRead(ExpectedResultFieldCreate):
    id: str
    arena_record_id: str
    created_at: datetime | None = None
    updated_at: datetime | None = None


class ArenaRecordCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str = Field(..., min_length=1, max_length=255)
    arena_type: ArenaType
    source_name: str | None = Field(default=None, max_length=255)
    source_reference: str | None = Field(default=None, max_length=500)
    description: str | None = None
    compatibility_notes: Any | None = None
    governance_metadata: Any | None = None
    visibility: ArenaVisibility = "private"
    status: ArenaStatus = "draft"
    evidence_requirements: list[EvidenceRequirementCreate] = Field(default_factory=list)
    expected_result_fields: list[ExpectedResultFieldCreate] = Field(default_factory=list)


class ArenaRecordUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str | None = Field(default=None, min_length=1, max_length=255)
    arena_type: ArenaType | None = None
    source_name: str | None = Field(default=None, max_length=255)
    source_reference: str | None = Field(default=None, max_length=500)
    description: str | None = None
    compatibility_notes: Any | None = None
    governance_metadata: Any | None = None
    visibility: ArenaVisibility | None = None
    status: ArenaStatus | None = None
    evidence_requirements: list[EvidenceRequirementCreate] | None = None
    expected_result_fields: list[ExpectedResultFieldCreate] | None = None


class ArenaRecordRead(BaseModel):
    id: str
    name: str
    arena_type: str
    source_name: str | None = None
    source_reference: str | None = None
    description: str | None = None
    compatibility_notes: Any | None = None
    governance_metadata: Any | None = None
    visibility: str
    status: str
    created_at: datetime | None = None
    updated_at: datetime | None = None
    archived_at: datetime | None = None
    evidence_requirements: list[EvidenceRequirementRead] = Field(default_factory=list)
    expected_result_fields: list[ExpectedResultFieldRead] = Field(default_factory=list)


class ArenaRecordSummary(BaseModel):
    id: str
    name: str
    arena_type: str
    source_name: str | None = None
    source_reference: str | None = None
    description: str | None = None
    visibility: str
    status: str
    created_at: datetime | None = None
    updated_at: datetime | None = None
    archived_at: datetime | None = None


class ArenaReadinessRead(BaseModel):
    status: Literal["ready", "incomplete", "blocked", "archived"]
    blockers: list[str] = Field(default_factory=list)
    warnings: list[str] = Field(default_factory=list)
    info: list[str] = Field(default_factory=list)
    comparable: bool
    can_create_session_shell: bool


__all__ = [
    "ARENA_TYPES",
    "ARENA_STATUSES",
    "ARENA_VISIBILITIES",
    "EVIDENCE_TYPES",
    "EXPECTED_RESULT_VALUE_TYPES",
    "METRIC_DIRECTIONS",
    "ArenaRecordCreate",
    "ArenaRecordUpdate",
    "ArenaRecordRead",
    "ArenaRecordSummary",
    "ArenaReadinessRead",
    "EvidenceRequirementCreate",
    "EvidenceRequirementRead",
    "ExpectedResultFieldCreate",
    "ExpectedResultFieldRead",
]
