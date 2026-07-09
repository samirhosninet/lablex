import os
import tempfile
import uuid

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from src.core.arena_readiness import (
    BLOCKER_ARENA_NAME,
    BLOCKER_ARENA_TYPE,
    BLOCKER_CLOSED,
    BLOCKER_DESCRIPTION,
    BLOCKER_EVIDENCE,
    BLOCKER_EXPECTED_RESULTS,
    BLOCKER_GOVERNANCE,
    BLOCKER_METRIC_DIRECTION,
    BLOCKER_SOURCE_REFERENCE,
    INFO_EXTERNAL_EXECUTION,
    INFO_MANUAL_EVIDENCE,
    WARNING_LIMITED_COMPARISON,
    WARNING_MANUAL_EVIDENCE,
    WARNING_NO_SOURCE_REFERENCE,
    evaluate_arena_readiness,
)
from src.core.database import Base
from src.models.api_key import APIKey  # noqa: F401
from src.models.evaluation import (
    ArenaRecord,
    AuditEvent,
    Comparison,
    EvidenceRequirement,
    ExpectedResultField,
    NormalizedResult,
    RawResult,
    RunSpec,
    ToolRun,
)
from src.models.tenant import Tenant
from src.models.user import User  # noqa: F401


TEST_DB_FILE = os.path.join(tempfile.gettempdir(), f"lablex_arena_readiness_{uuid.uuid4().hex}.db")
TEST_DATABASE_URL = f"sqlite:///{TEST_DB_FILE}"
engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine, expire_on_commit=False)


@pytest.fixture(scope="function")
def db_session():
    if TEST_DB_FILE and os.path.exists(TEST_DB_FILE):
        try:
            os.remove(TEST_DB_FILE)
        except Exception:
            pass

    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    db.add(Tenant(id="tenant_readiness_1", name="Readiness Tenant One"))
    db.commit()

    yield db

    db.close()
    Base.metadata.drop_all(bind=engine)
    if TEST_DB_FILE and os.path.exists(TEST_DB_FILE):
        try:
            os.remove(TEST_DB_FILE)
        except Exception:
            pass


def make_arena(**overrides):
    data = {
        "tenant_id": "tenant_readiness_1",
        "name": "Metadata Readiness Arena",
        "arena_type": "benchmark",
        "source_name": "User supplied reference",
        "source_reference": "https://example.test/reference",
        "description": "Metadata used to prepare later evidence collection.",
        "compatibility_notes": {"participant_profile": "generic participant"},
        "governance_metadata": {"review_level": "standard"},
        "visibility": "team",
        "status": "draft",
    }
    data.update(overrides)
    arena = ArenaRecord(**data)
    arena.evidence_requirements.append(make_evidence_requirement())
    arena.expected_result_fields.append(make_expected_result_field())
    return arena


def make_evidence_requirement(**overrides):
    data = {
        "tenant_id": "tenant_readiness_1",
        "evidence_label": "Result file",
        "evidence_type": "file_reference",
        "required": True,
        "manual_evidence_mode": True,
        "source_reference_required": True,
        "display_order": 1,
    }
    data.update(overrides)
    return EvidenceRequirement(**data)


def make_expected_result_field(**overrides):
    data = {
        "tenant_id": "tenant_readiness_1",
        "field_label": "Accuracy",
        "value_type": "numeric",
        "required": True,
        "metric_direction": "higher_is_better",
        "comparability_group": "quality",
        "display_priority": 1,
    }
    data.update(overrides)
    return ExpectedResultField(**data)


def assert_result_shape(result):
    assert set(result.keys()) == {
        "status",
        "blockers",
        "warnings",
        "info",
        "comparable",
        "can_create_session_shell",
    }
    assert result["status"] in {"ready", "incomplete", "blocked", "archived"}
    assert isinstance(result["blockers"], list)
    assert isinstance(result["warnings"], list)
    assert isinstance(result["info"], list)
    assert isinstance(result["comparable"], bool)
    assert isinstance(result["can_create_session_shell"], bool)


def test_ready_arena_returns_ready_and_session_shell_allowed():
    result = evaluate_arena_readiness(make_arena())

    assert_result_shape(result)
    assert result["status"] == "ready"
    assert result["blockers"] == []
    assert result["comparable"] is True
    assert result["can_create_session_shell"] is True


def test_missing_required_metadata_blocks_session_shell():
    arena = make_arena(
        name=" ",
        arena_type=" ",
        description=" ",
        compatibility_notes={"governance_metadata_required": True},
        governance_metadata=None,
    )

    result = evaluate_arena_readiness(arena)

    assert result["status"] == "blocked"
    assert BLOCKER_ARENA_NAME in result["blockers"]
    assert BLOCKER_ARENA_TYPE in result["blockers"]
    assert BLOCKER_DESCRIPTION in result["blockers"]
    assert BLOCKER_GOVERNANCE in result["blockers"]
    assert result["can_create_session_shell"] is False


def test_missing_evidence_requirements_blocks_session_shell():
    arena = make_arena()
    arena.evidence_requirements = []

    result = evaluate_arena_readiness(arena)

    assert result["status"] == "incomplete"
    assert BLOCKER_EVIDENCE in result["blockers"]
    assert result["can_create_session_shell"] is False


def test_missing_expected_result_fields_blocks_session_shell():
    arena = make_arena()
    arena.expected_result_fields = []

    result = evaluate_arena_readiness(arena)

    assert result["status"] == "incomplete"
    assert BLOCKER_EXPECTED_RESULTS in result["blockers"]
    assert result["comparable"] is False
    assert result["can_create_session_shell"] is False


def test_missing_source_reference_blocks_when_required():
    result = evaluate_arena_readiness(make_arena(source_reference=None))

    assert result["status"] == "incomplete"
    assert BLOCKER_SOURCE_REFERENCE in result["blockers"]
    assert WARNING_NO_SOURCE_REFERENCE not in result["warnings"]
    assert result["can_create_session_shell"] is False


def test_optional_source_reference_warns_without_blocking():
    arena = make_arena(arena_type="custom_arena", source_reference=None)

    result = evaluate_arena_readiness(arena)

    assert result["status"] == "ready"
    assert result["blockers"] == []
    assert WARNING_NO_SOURCE_REFERENCE in result["warnings"]
    assert result["can_create_session_shell"] is True


def test_archived_arena_blocks_session_shell():
    result = evaluate_arena_readiness(make_arena(status="archived"))

    assert result["status"] == "archived"
    assert BLOCKER_CLOSED in result["blockers"]
    assert result["can_create_session_shell"] is False


def test_manual_evidence_mode_adds_warning_and_info():
    result = evaluate_arena_readiness(make_arena())

    assert WARNING_MANUAL_EVIDENCE in result["warnings"]
    assert INFO_MANUAL_EVIDENCE in result["info"]
    assert INFO_EXTERNAL_EXECUTION in result["info"]
    assert result["can_create_session_shell"] is True


def test_neutral_metric_direction_limits_comparison_without_blocking_session_shell():
    arena = make_arena()
    arena.expected_result_fields = [make_expected_result_field(metric_direction="neutral")]

    result = evaluate_arena_readiness(arena)

    assert result["status"] == "ready"
    assert result["comparable"] is False
    assert WARNING_LIMITED_COMPARISON in result["warnings"]
    assert result["can_create_session_shell"] is True


def test_missing_metric_direction_blocks_only_when_comparison_required():
    arena = make_arena()
    arena.expected_result_fields = [make_expected_result_field(metric_direction="")]

    session_result = evaluate_arena_readiness(arena)
    comparison_result = evaluate_arena_readiness(arena, comparison_required=True)

    assert session_result["status"] == "ready"
    assert session_result["can_create_session_shell"] is True
    assert session_result["comparable"] is False
    assert BLOCKER_METRIC_DIRECTION in comparison_result["blockers"]
    assert comparison_result["can_create_session_shell"] is False


def test_comparison_fields_must_share_compatible_metadata():
    arena = make_arena()

    compatible = evaluate_arena_readiness(
        arena,
        comparison_fields=[make_expected_result_field(field_label="Accuracy")],
    )
    incompatible = evaluate_arena_readiness(
        arena,
        comparison_fields=[make_expected_result_field(field_label="Latency", metric_direction="lower_is_better")],
    )

    assert compatible["comparable"] is True
    assert incompatible["comparable"] is False
    assert WARNING_LIMITED_COMPARISON in incompatible["warnings"]
    assert incompatible["can_create_session_shell"] is True


def test_readiness_check_creates_no_side_effects(db_session):
    arena = make_arena(id="readiness_arena")
    db_session.add(arena)
    db_session.commit()

    before_counts = {
        "runspecs": db_session.query(RunSpec).count(),
        "tool_runs": db_session.query(ToolRun).count(),
        "raw_results": db_session.query(RawResult).count(),
        "normalized_results": db_session.query(NormalizedResult).count(),
        "comparisons": db_session.query(Comparison).count(),
        "audit_events": db_session.query(AuditEvent).count(),
        "evidence_requirements": db_session.query(EvidenceRequirement).count(),
        "expected_result_fields": db_session.query(ExpectedResultField).count(),
    }

    result = evaluate_arena_readiness(arena)

    assert result["status"] == "ready"
    assert db_session.query(RunSpec).count() == before_counts["runspecs"]
    assert db_session.query(ToolRun).count() == before_counts["tool_runs"]
    assert db_session.query(RawResult).count() == before_counts["raw_results"]
    assert db_session.query(NormalizedResult).count() == before_counts["normalized_results"]
    assert db_session.query(Comparison).count() == before_counts["comparisons"]
    assert db_session.query(AuditEvent).count() == before_counts["audit_events"]
    assert db_session.query(EvidenceRequirement).count() == before_counts["evidence_requirements"]
    assert db_session.query(ExpectedResultField).count() == before_counts["expected_result_fields"]


def test_readiness_result_uses_no_forbidden_copy():
    result = evaluate_arena_readiness(make_arena())
    rendered = " ".join(
        [result["status"]]
        + result["blockers"]
        + result["warnings"]
        + result["info"]
        + [str(result["comparable"]), str(result["can_create_session_shell"])]
    ).casefold()
    forbidden_phrases = [
        " ".join(("platform", "validated")),
        " ".join(("benchmark", "ready", "to", "run")),
        " ".join(("runner", "available")),
        " ".join(("endpoint", "connected")),
        " ".join(("official", "score", "verified")),
        " ".join(("submission", "ready")),
        " ".join(("model", "evaluation", "started")),
        "".join(("exec", "ute")),
        " ".join(("run", "benchmark")),
        " ".join(("llm", "judge")),
        " ".join(("scoring", "engine")),
        " ".join(("winner", "determined")),
    ]

    for phrase in forbidden_phrases:
        assert phrase not in rendered
