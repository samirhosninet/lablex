from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

from src.models.evaluation import (
    NORMALIZED_RESULT_DIRECTIONS,
    NORMALIZED_RESULT_VALUE_TYPES,
    NORMALIZED_RESULT_WARNINGS,
)

NormalizedResultValueType = Literal[
    "numeric",
    "text",
    "boolean",
    "categorical",
    "link_reference",
    "file_reference",
    "external_position_reference",
    "observation",
    "barrier_note",
]
NormalizedResultDirection = Literal[
    "higher_is_better",
    "lower_is_better",
    "target_match",
    "informational",
    "not_applicable",
]
NormalizedResultWarning = Literal[
    "missing_source_evidence",
    "non_comparable_unit",
    "user_attested_value",
    "incomplete_value",
    "external_context_required",
    "manually_recorded_value",
]


class NormalizedResultContract(BaseModel):
    model_config = ConfigDict(extra="forbid")

    runspec_id: str | None = None
    arena_record_id: str | None = None
    source_evidence_record_id: str | None = None
    result_key: str = Field(..., min_length=1, max_length=255)
    value_type: NormalizedResultValueType
    recorded_value: Any | None = None
    recorded_label: str | None = Field(default=None, max_length=255)
    units: str | None = Field(default=None, max_length=100)
    direction: NormalizedResultDirection = "informational"
    limitations_note: str | None = None
    comparability_group: str | None = Field(default=None, max_length=100)
    user_attested: bool = False
    normalization_warning: NormalizedResultWarning | None = None


class NormalizedResultRead(NormalizedResultContract):
    id: str
    created_at: datetime | None = None
    updated_at: datetime | None = None


__all__ = [
    "NORMALIZED_RESULT_DIRECTIONS",
    "NORMALIZED_RESULT_VALUE_TYPES",
    "NORMALIZED_RESULT_WARNINGS",
    "NormalizedResultContract",
    "NormalizedResultDirection",
    "NormalizedResultRead",
    "NormalizedResultValueType",
    "NormalizedResultWarning",
]
