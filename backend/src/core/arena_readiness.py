from __future__ import annotations

from typing import Any, Iterable

from src.models.evaluation import ArenaRecord, ExpectedResultField

READY_STATUS = "ready"
INCOMPLETE_STATUS = "incomplete"
BLOCKED_STATUS = "blocked"
CLOSED_STATUS = "archived"

BLOCKER_ARENA_NAME = "Arena name is required."
BLOCKER_ARENA_TYPE = "Arena type is required."
BLOCKER_DESCRIPTION = "Description required. Explain what is being evaluated."
BLOCKER_EVIDENCE = "Missing evidence requirements. Add what proof should be collected later."
BLOCKER_EXPECTED_RESULTS = "Expected metrics required before session setup."
BLOCKER_SOURCE_REFERENCE = "Source reference needed for this Arena type."
BLOCKER_METRIC_DIRECTION = "Metric direction needed for comparison."
BLOCKER_GOVERNANCE = "Governance metadata required by policy."
BLOCKER_CLOSED = "This Arena is archived. Restore it before starting a new session."

WARNING_MANUAL_EVIDENCE = "Manual Evidence Mode. Evidence will be added later by the user."
WARNING_NO_SOURCE_REFERENCE = "No source reference provided. This is allowed for this Arena type."
WARNING_LIMITED_COMPARISON = "Metric direction is neutral or not comparable. Comparison may be limited."
WARNING_SOURCE_NAME = "Source name is user-provided and not officially verified by LabLex."
WARNING_EXTERNAL_OUTCOME = "External outcome must be added later as evidence."

INFO_EXTERNAL_EXECUTION = "External execution remains outside LabLex."
INFO_SESSION_SHELL = "LabLex will create a session shell only."
INFO_EVIDENCE_LATER = "Evidence must be added later."
INFO_MANUAL_EVIDENCE = "This Arena uses manually supplied evidence."
INFO_SOURCE_REFERENCES = "Source references are user-provided unless separately verified."

SOURCE_REFERENCE_REQUIRED_TYPES = {"competition", "benchmark"}
SOURCE_REFERENCE_OPTIONAL_TYPES = {
    "game_interactive_arena",
    "human_review",
    "custom_arena",
    "manual_evidence_only",
}
COMPARABLE_DIRECTIONS = {"higher_is_better", "lower_is_better"}


def evaluate_arena_readiness(
    arena: ArenaRecord,
    comparison_fields: Iterable[ExpectedResultField] | None = None,
    comparison_required: bool = False,
) -> dict[str, Any]:
    blockers: list[str] = []
    warnings: list[str] = []
    info: list[str] = [
        INFO_EXTERNAL_EXECUTION,
        INFO_SESSION_SHELL,
        INFO_EVIDENCE_LATER,
        INFO_SOURCE_REFERENCES,
    ]

    evidence_requirements = list(arena.evidence_requirements or [])
    expected_result_fields = list(arena.expected_result_fields or [])

    if arena.status == "archived" or arena.archived_at is not None:
        blockers.append(BLOCKER_CLOSED)
    if not _has_text(arena.name):
        blockers.append(BLOCKER_ARENA_NAME)
    if not _has_text(arena.arena_type):
        blockers.append(BLOCKER_ARENA_TYPE)
    if not _has_text(arena.description):
        blockers.append(BLOCKER_DESCRIPTION)
    if not evidence_requirements:
        blockers.append(BLOCKER_EVIDENCE)
    if not expected_result_fields:
        blockers.append(BLOCKER_EXPECTED_RESULTS)
    if _source_reference_required(arena) and not _has_text(arena.source_reference):
        blockers.append(BLOCKER_SOURCE_REFERENCE)
    elif not _has_text(arena.source_reference):
        warnings.append(WARNING_NO_SOURCE_REFERENCE)
    if _governance_metadata_required(arena) and not arena.governance_metadata:
        blockers.append(BLOCKER_GOVERNANCE)

    if _uses_manual_evidence(evidence_requirements):
        warnings.append(WARNING_MANUAL_EVIDENCE)
        info.append(INFO_MANUAL_EVIDENCE)
    if _has_text(arena.source_name):
        warnings.append(WARNING_SOURCE_NAME)
    if evidence_requirements:
        warnings.append(WARNING_EXTERNAL_OUTCOME)

    comparable, comparison_warnings, comparison_blockers = _assess_comparability(
        expected_result_fields,
        list(comparison_fields or []),
        comparison_required,
    )
    warnings.extend(comparison_warnings)
    blockers.extend(comparison_blockers)

    status = _status_for(arena, blockers)
    return {
        "status": status,
        "blockers": _dedupe(blockers),
        "warnings": _dedupe(warnings),
        "info": _dedupe(info),
        "comparable": comparable,
        "can_create_session_shell": not blockers,
    }


def _source_reference_required(arena: ArenaRecord) -> bool:
    if arena.arena_type in SOURCE_REFERENCE_REQUIRED_TYPES:
        return True
    if arena.arena_type == "external_tool_output":
        return _has_text(arena.source_name) or _has_text(arena.description)
    return False


def _governance_metadata_required(arena: ArenaRecord) -> bool:
    notes = arena.compatibility_notes or {}
    return isinstance(notes, dict) and notes.get("governance_metadata_required") is True


def _assess_comparability(
    fields: list[ExpectedResultField],
    comparison_fields: list[ExpectedResultField],
    comparison_required: bool,
) -> tuple[bool, list[str], list[str]]:
    if not fields:
        return False, [], []

    warnings: list[str] = []
    blockers: list[str] = []
    comparable_fields = [field for field in fields if _is_comparable_field(field)]
    if len(comparable_fields) != len(fields):
        warnings.append(WARNING_LIMITED_COMPARISON)
        if comparison_required and any(not _has_text(field.metric_direction) for field in fields):
            blockers.append(BLOCKER_METRIC_DIRECTION)

    comparable = bool(comparable_fields)
    if comparison_fields:
        comparable = _has_compatible_shared_field(comparable_fields, comparison_fields)
        if not comparable:
            warnings.append(WARNING_LIMITED_COMPARISON)

    return comparable, warnings, blockers


def _has_compatible_shared_field(
    fields: list[ExpectedResultField],
    comparison_fields: list[ExpectedResultField],
) -> bool:
    comparison_index = {
        _field_key(field): field
        for field in comparison_fields
        if _is_comparable_field(field)
    }
    for field in fields:
        other = comparison_index.get(_field_key(field))
        if not other:
            continue
        if field.value_type != other.value_type:
            continue
        if field.metric_direction != other.metric_direction:
            continue
        if (field.comparability_group or "") != (other.comparability_group or ""):
            continue
        return True
    return False


def _field_key(field: ExpectedResultField) -> str:
    return (field.field_label or "").strip().casefold()


def _is_comparable_field(field: ExpectedResultField) -> bool:
    return field.metric_direction in COMPARABLE_DIRECTIONS


def _uses_manual_evidence(evidence_requirements: list) -> bool:
    return any(item.manual_evidence_mode for item in evidence_requirements)


def _has_text(value: str | None) -> bool:
    return bool(value and value.strip())


def _status_for(arena: ArenaRecord, blockers: list[str]) -> str:
    if arena.status == "archived" or arena.archived_at is not None:
        return CLOSED_STATUS
    if BLOCKER_GOVERNANCE in blockers:
        return BLOCKED_STATUS
    if blockers:
        return INCOMPLETE_STATUS
    return READY_STATUS


def _dedupe(values: list[str]) -> list[str]:
    return list(dict.fromkeys(values))
