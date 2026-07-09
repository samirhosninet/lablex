import os
import tempfile
import uuid

import pytest
from pydantic import ValidationError
from sqlalchemy import create_engine, event
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import sessionmaker

from src.core.database import Base
from src.models.api_key import APIKey  # noqa: F401
from src.models.evaluation import (
    NORMALIZED_RESULT_DIRECTIONS,
    NORMALIZED_RESULT_VALUE_TYPES,
    NORMALIZED_RESULT_WARNINGS,
    ArenaRecord,
    Comparison,
    EvidenceRecord,
    NormalizedResult,
    RawResult,
    RunSpec,
    ToolRun,
)
from src.models.tenant import Tenant
from src.models.user import User  # noqa: F401
from src.schemas.normalized_results import NormalizedResultContract, NormalizedResultRead


TEST_DB_FILE = os.path.join(tempfile.gettempdir(), f"lablex_normalized_contract_{uuid.uuid4().hex}.db")
TEST_DATABASE_URL = f"sqlite:///{TEST_DB_FILE}"
engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})


@event.listens_for(engine, "connect")
def enable_sqlite_foreign_keys(dbapi_connection, _connection_record):
    cursor = dbapi_connection.cursor()
    cursor.execute("PRAGMA foreign_keys=ON")
    cursor.close()


TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(scope="function")
def db_session():
    if TEST_DB_FILE and os.path.exists(TEST_DB_FILE):
        try:
            os.remove(TEST_DB_FILE)
        except Exception:
            pass

    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    db.add_all([
        Tenant(id="tenant_1", name="Tenant One"),
        Tenant(id="tenant_2", name="Tenant Two"),
    ])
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
        "id": "arena_1",
        "tenant_id": "tenant_1",
        "name": "Normalized Result Arena",
        "arena_type": "benchmark",
        "visibility": "team",
        "status": "ready",
    }
    data.update(overrides)
    return ArenaRecord(**data)


def make_runspec(**overrides):
    data = {
        "id": "session_1",
        "tenant_id": "tenant_1",
        "status": "locked",
        "components": {},
        "snapshots": {},
    }
    data.update(overrides)
    return RunSpec(**data)


def make_run(**overrides):
    data = {
        "id": "run_1",
        "tenant_id": "tenant_1",
        "runspec_id": "session_1",
        "status": "completed",
    }
    data.update(overrides)
    return ToolRun(**data)


def make_raw(**overrides):
    data = {
        "id": "raw_1",
        "tenant_id": "tenant_1",
        "run_id": "run_1",
        "storage_path": "local://test.json",
        "storage_status": "active",
        "source_type": "manual",
    }
    data.update(overrides)
    return RawResult(**data)


def make_evidence(**overrides):
    data = {
        "id": "evidence_1",
        "tenant_id": "tenant_1",
        "runspec_id": "session_1",
        "arena_record_id": "arena_1",
        "display_label": "User supplied result value",
        "evidence_type": "manual_result_value",
        "quality_state": "received",
        "masking_status": "not_masked",
        "retention_status": "active",
        "storage_status": "referenced",
        "user_attested": True,
        "recorded_value": {"observation": "value supplied by user"},
    }
    data.update(overrides)
    return EvidenceRecord(**data)


def make_normalized(**overrides):
    data = {
        "id": "normalized_1",
        "tenant_id": "tenant_1",
        "run_id": "run_1",
        "raw_result_id": "raw_1",
        "runspec_id": "session_1",
        "arena_record_id": "arena_1",
        "source_evidence_record_id": "evidence_1",
        "result_key": "accuracy_display_value",
        "value_type": "numeric",
        "recorded_value": 0.82,
        "recorded_label": "Accuracy copied from supplied evidence",
        "units": "percent",
        "direction": "higher_is_better",
        "limitations_note": "User supplied context only.",
        "comparability_group": "quality",
        "user_attested": True,
        "normalization_warning": "user_attested_value",
        "normalization_status": "completed",
        "warnings": ["user_attested_value"],
        "metrics_summary": {"accuracy_display_value": 0.82},
    }
    data.update(overrides)
    return NormalizedResult(**data)


def seed_parent_context(db_session):
    db_session.add_all([make_arena(), make_runspec()])
    db_session.commit()
    db_session.add_all([make_run(), make_raw(), make_evidence()])
    db_session.commit()


def test_allowed_value_types_directions_and_warnings_are_accepted(db_session):
    seed_parent_context(db_session)

    for index, value_type in enumerate(NORMALIZED_RESULT_VALUE_TYPES):
        db_session.add(make_normalized(
            id=f"normalized_type_{index}",
            result_key=f"value_type_{index}",
            value_type=value_type,
            direction="informational",
            normalization_warning=None,
        ))
    for index, direction in enumerate(NORMALIZED_RESULT_DIRECTIONS):
        db_session.add(make_normalized(
            id=f"normalized_direction_{index}",
            result_key=f"direction_{index}",
            direction=direction,
            normalization_warning=None,
        ))
    for index, warning in enumerate(NORMALIZED_RESULT_WARNINGS):
        db_session.add(make_normalized(
            id=f"normalized_warning_{index}",
            result_key=f"warning_{index}",
            direction="informational",
            normalization_warning=warning,
        ))

    db_session.commit()

    expected_count = len(NORMALIZED_RESULT_VALUE_TYPES) + len(NORMALIZED_RESULT_DIRECTIONS) + len(NORMALIZED_RESULT_WARNINGS)
    assert db_session.query(NormalizedResult).count() == expected_count


def test_forbidden_value_direction_and_warning_meanings_are_rejected(db_session):
    seed_parent_context(db_session)
    forbidden_value_types = {"official_score", "platform_score_verified", "leaderboard_verification"}
    forbidden_directions = {"winner", "best_model", "official_rank", "platform_rank_verified", "judged_by_lablex", "scored_by_lablex"}
    forbidden_warnings = {"failed_verification", "platform_rejected", "benchmark_failed", "model_failed", "judge_disagreed", "score_invalidated"}

    assert forbidden_value_types.isdisjoint(NORMALIZED_RESULT_VALUE_TYPES)
    assert forbidden_directions.isdisjoint(NORMALIZED_RESULT_DIRECTIONS)
    assert forbidden_warnings.isdisjoint(NORMALIZED_RESULT_WARNINGS)

    db_session.add(make_normalized(value_type="official_score"))
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()

    db_session.add(make_normalized(direction="winner"))
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()

    db_session.add(make_normalized(normalization_warning="failed_verification"))
    with pytest.raises(IntegrityError):
        db_session.commit()


def test_source_evidence_link_is_tenant_safe(db_session):
    seed_parent_context(db_session)
    db_session.add(make_normalized())
    db_session.commit()

    stored = db_session.query(NormalizedResult).filter_by(id="normalized_1").one()
    assert stored.tenant_id == "tenant_1"
    assert stored.source_evidence_record.id == "evidence_1"
    assert stored.source_evidence_record.tenant_id == "tenant_1"
    assert stored.runspec.id == "session_1"
    assert stored.arena_record.id == "arena_1"


def test_cross_tenant_source_and_context_references_are_blocked(db_session):
    seed_parent_context(db_session)
    db_session.add_all([
        make_arena(id="arena_2", tenant_id="tenant_2"),
        make_runspec(id="session_2", tenant_id="tenant_2"),
    ])
    db_session.commit()
    db_session.add_all([
        make_run(id="run_2", tenant_id="tenant_2", runspec_id="session_2"),
        make_raw(id="raw_2", tenant_id="tenant_2", run_id="run_2"),
        make_evidence(id="evidence_2", tenant_id="tenant_2", runspec_id="session_2", arena_record_id="arena_2"),
    ])
    db_session.commit()

    db_session.add(make_normalized(id="cross_evidence", source_evidence_record_id="evidence_1", tenant_id="tenant_2", run_id="run_2", raw_result_id="raw_2", runspec_id="session_2", arena_record_id="arena_2"))
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()

    db_session.add(make_normalized(id="cross_session", runspec_id="session_1", tenant_id="tenant_2", run_id="run_2", raw_result_id="raw_2", arena_record_id="arena_2", source_evidence_record_id="evidence_2"))
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()

    db_session.add(make_normalized(id="cross_arena", arena_record_id="arena_1", tenant_id="tenant_2", run_id="run_2", raw_result_id="raw_2", runspec_id="session_2", source_evidence_record_id="evidence_2"))
    with pytest.raises(IntegrityError):
        db_session.commit()


def test_schema_accepts_contract_and_rejects_forbidden_extra_fields():
    payload = NormalizedResultContract(
        runspec_id="session_1",
        arena_record_id="arena_1",
        source_evidence_record_id="evidence_1",
        result_key="accuracy_display_value",
        value_type="numeric",
        recorded_value=0.82,
        recorded_label="Accuracy copied from supplied evidence",
        units="percent",
        direction="higher_is_better",
        limitations_note="User supplied context only.",
        comparability_group="quality",
        user_attested=True,
        normalization_warning="user_attested_value",
    )
    assert payload.value_type == "numeric"
    assert payload.normalization_warning == "user_attested_value"

    with pytest.raises(ValidationError):
        NormalizedResultContract(
            result_key="unsafe",
            value_type="numeric",
            official_score=0.99,
        )


def test_forbidden_fields_are_absent_from_model_schema_and_migration():
    forbidden_fields = {
        "connector_id",
        "adapter_id",
        "runner_id",
        "endpoint_url",
        "webhook_url",
        "api_token",
        "credential",
        "platform_submission_id",
        "official_score",
        "official_score_verified",
        "official_ranking",
        "leaderboard_verification",
        "platform_score_verified",
        "native_integration_enabled",
        "model_invocation_config",
        "judge_prompt",
        "scoring_formula",
        "scoring_engine",
        "winner",
        "best_model",
        "execution_command",
        "docker_command",
        "platform_api_status",
        "source_manifest_id",
    }
    model_columns = set(NormalizedResult.__table__.columns.keys())
    schema_fields = set(NormalizedResultContract.model_fields.keys()) | set(NormalizedResultRead.model_fields.keys())

    assert forbidden_fields.isdisjoint(model_columns)
    assert forbidden_fields.isdisjoint(schema_fields)

    migration_path = os.path.join(
        os.path.dirname(__file__), "..", "alembic", "versions", "c4a1b2d3e4f5_add_normalized_results_contract.py"
    )
    with open(migration_path, encoding="utf-8-sig") as migration_file:
        migration_text = migration_file.read()
    for field_name in forbidden_fields:
        assert field_name not in migration_text


def test_contract_adds_no_comparison_report_or_execution_behavior():
    assert not hasattr(NormalizedResult, "comparison")
    assert not hasattr(NormalizedResult, "report")
    assert not hasattr(NormalizedResult, "audit_event")
    assert "normalized_result_id" not in set(Comparison.__table__.columns.keys())
