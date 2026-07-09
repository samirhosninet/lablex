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
    EVIDENCE_MASKING_STATUSES,
    EVIDENCE_QUALITY_STATES,
    EVIDENCE_RECORD_TYPES,
    EVIDENCE_RETENTION_STATUSES,
    EVIDENCE_STORAGE_STATUSES,
    ArenaRecord,
    EvidenceRecord,
    RunSpec,
)
from src.models.tenant import Tenant
from src.models.user import User  # noqa: F401
from src.schemas.evidence_records import EvidenceRecordCreate, EvidenceRecordRead


TEST_DB_FILE = os.path.join(tempfile.gettempdir(), f"lablex_evidence_contract_{uuid.uuid4().hex}.db")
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
        "name": "Evidence Contract Arena",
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


def make_evidence(**overrides):
    data = {
        "tenant_id": "tenant_1",
        "display_label": "User supplied screenshot reference",
        "evidence_type": "screenshot_reference",
        "quality_state": "received",
        "source_note": "External source page described by user.",
        "user_note": "Reviewed by workspace operator.",
        "safe_reference_label": "Screenshot reference A",
        "masking_status": "not_masked",
        "sensitivity_label": "internal",
        "retention_status": "active",
        "storage_status": "referenced",
        "user_attested": True,
        "recorded_value": {"observation": "value supplied by user"},
    }
    data.update(overrides)
    return EvidenceRecord(**data)


def test_allowed_evidence_types_and_quality_states_are_accepted(db_session):
    for index, evidence_type in enumerate(EVIDENCE_RECORD_TYPES):
        db_session.add(make_evidence(
            id=f"evidence_type_{index}",
            display_label=f"Evidence type {index}",
            evidence_type=evidence_type,
        ))
    for index, quality_state in enumerate(EVIDENCE_QUALITY_STATES):
        db_session.add(make_evidence(
            id=f"evidence_state_{index}",
            display_label=f"Evidence state {index}",
            quality_state=quality_state,
        ))

    db_session.commit()

    assert db_session.query(EvidenceRecord).count() == len(EVIDENCE_RECORD_TYPES) + len(EVIDENCE_QUALITY_STATES)


def test_forbidden_evidence_states_do_not_exist_and_are_rejected(db_session):
    forbidden_states = {
        "verified_official",
        "platform_verified",
        "score_certified",
        "submission_confirmed",
        "benchmark_passed",
        "winner_confirmed",
    }
    assert forbidden_states.isdisjoint(EVIDENCE_QUALITY_STATES)

    db_session.add(make_evidence(quality_state="platform_verified"))
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()

    db_session.add(make_evidence(evidence_type="evidence_ingested_automatically"))
    with pytest.raises(IntegrityError):
        db_session.commit()


def test_evidence_record_is_tenant_scoped_and_links_to_safe_parent_context(db_session):
    arena = make_arena()
    runspec = make_runspec()
    evidence = make_evidence(
        id="evidence_with_context",
        arena_record_id=arena.id,
        runspec_id=runspec.id,
    )
    db_session.add_all([arena, runspec, evidence])
    db_session.commit()

    stored = db_session.query(EvidenceRecord).filter_by(id="evidence_with_context").one()
    assert stored.tenant_id == "tenant_1"
    assert stored.runspec.id == "session_1"
    assert stored.arena_record.id == "arena_1"


def test_cross_tenant_parent_references_are_blocked(db_session):
    db_session.add_all([make_arena(), make_runspec()])
    db_session.commit()

    db_session.add(make_evidence(
        id="cross_tenant_session",
        tenant_id="tenant_2",
        runspec_id="session_1",
    ))
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()

    db_session.add(make_evidence(
        id="cross_tenant_arena",
        tenant_id="tenant_2",
        arena_record_id="arena_1",
    ))
    with pytest.raises(IntegrityError):
        db_session.commit()


def test_masking_retention_and_storage_fields_are_safe_contract_fields(db_session):
    assert set(EVIDENCE_MASKING_STATUSES) == {"not_masked", "masked", "redacted"}
    assert set(EVIDENCE_RETENTION_STATUSES) == {"active", "archived", "expired", "deleted"}
    assert set(EVIDENCE_STORAGE_STATUSES) == {"referenced", "active", "archived", "expired", "deleted"}

    evidence = make_evidence(
        masking_status="masked",
        retention_status="expired",
        storage_status="referenced",
        safe_reference_label="Evidence reference expired according to retention policy.",
    )
    db_session.add(evidence)
    db_session.commit()

    stored = db_session.query(EvidenceRecord).one()
    assert stored.masking_status == "masked"
    assert stored.retention_status == "expired"
    assert stored.storage_status == "referenced"
    assert stored.safe_reference_label == "Evidence reference expired according to retention policy."


def test_forbidden_execution_platform_and_storage_fields_are_absent_from_model_and_schema():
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
        "source_manifest_id",
        "leaderboard_verification",
        "scoring_formula",
        "scoring_engine",
        "judge_prompt",
        "model_invocation_config",
        "winner",
        "execution_command",
        "docker_command",
        "platform_api_status",
        "local_path",
        "object_uri",
        "storage_path",
    }

    model_columns = set(EvidenceRecord.__table__.columns.keys())
    create_fields = set(EvidenceRecordCreate.model_fields.keys())
    read_fields = set(EvidenceRecordRead.model_fields.keys())

    assert forbidden_fields.isdisjoint(model_columns)
    assert forbidden_fields.isdisjoint(create_fields)
    assert forbidden_fields.isdisjoint(read_fields)
    assert "tenant_id" not in create_fields
    assert "tenant_id" not in read_fields


def test_schema_accepts_safe_reference_contract_and_rejects_forbidden_extras():
    payload = EvidenceRecordCreate(
        display_label="Barrier note supplied by user",
        evidence_type="barrier_note",
        quality_state="needs_review",
        source_note="User described the external blocker.",
        user_note="Manual Evidence Mode. Evidence is added by the user or organization.",
        safe_reference_label="Barrier note A",
        masking_status="redacted",
        sensitivity_label="restricted",
        retention_status="active",
        storage_status="referenced",
        user_attested=True,
        recorded_value={"observation": "external access blocked"},
    )
    assert payload.evidence_type == "barrier_note"
    assert payload.recorded_value == {"observation": "external access blocked"}

    with pytest.raises(ValidationError):
        EvidenceRecordCreate(
            display_label="Unsafe platform result",
            evidence_type="text_note",
            official_score=0.99,
        )


def test_evidence_contract_adds_no_result_comparison_or_governance_side_effects():
    assert not hasattr(EvidenceRecord, "normalized_result")
    assert not hasattr(EvidenceRecord, "comparison")
    assert not hasattr(EvidenceRecord, "audit_event")
