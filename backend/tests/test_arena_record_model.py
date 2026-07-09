import os
import tempfile
import uuid

import pytest
from sqlalchemy import create_engine, event
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import sessionmaker

from src.core.database import Base
from src.models.evaluation import (
    ARENA_STATUSES,
    ARENA_TYPES,
    ARENA_VISIBILITIES,
    EVIDENCE_TYPES,
    EXPECTED_RESULT_VALUE_TYPES,
    METRIC_DIRECTIONS,
    ArenaRecord,
    EvidenceRequirement,
    ExpectedResultField,
)
from src.models.api_key import APIKey  # noqa: F401
from src.models.tenant import Tenant
from src.models.user import User  # noqa: F401


TEST_DB_FILE = os.path.join(tempfile.gettempdir(), f"lablex_arena_model_{uuid.uuid4().hex}.db")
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
        "tenant_id": "tenant_1",
        "name": "Generic Reliability Arena",
        "arena_type": "benchmark",
        "source_name": "External reference set",
        "source_reference": "https://example.test/reference",
        "description": "Descriptive arena context for externally produced evidence.",
        "compatibility_notes": {"participant_profile": "model or agent reference"},
        "governance_metadata": {"review_level": "standard"},
        "visibility": "team",
        "status": "draft",
    }
    data.update(overrides)
    return ArenaRecord(**data)


def test_arena_record_creation_with_generic_fields(db_session):
    arena = make_arena()
    db_session.add(arena)
    db_session.commit()

    stored = db_session.query(ArenaRecord).filter_by(name="Generic Reliability Arena").one()
    assert stored.id
    assert stored.tenant_id == "tenant_1"
    assert stored.arena_type == "benchmark"
    assert stored.status == "draft"
    assert stored.visibility == "team"
    assert stored.archived_at is None


def test_evidence_requirement_relationship(db_session):
    arena = make_arena()
    arena.evidence_requirements.append(EvidenceRequirement(
        tenant_id="tenant_1",
        evidence_label="External result file",
        evidence_type="file_reference",
        description="Reference to an externally produced result artifact.",
        required=True,
        accepted_formats=["json", "csv"],
        source_reference_required=True,
        manual_evidence_mode=True,
        example_source_note="Displayed as a descriptive hint only.",
        governance_note="Reviewed by workspace operator.",
        sensitivity_label="internal",
        display_order=1,
    ))

    db_session.add(arena)
    db_session.commit()
    db_session.refresh(arena)

    assert len(arena.evidence_requirements) == 1
    requirement = arena.evidence_requirements[0]
    assert requirement.arena_record_id == arena.id
    assert requirement.evidence_type == "file_reference"
    assert requirement.accepted_formats == ["json", "csv"]


def test_expected_result_field_relationship(db_session):
    arena = make_arena()
    arena.expected_result_fields.append(ExpectedResultField(
        tenant_id="tenant_1",
        field_label="Accuracy delta",
        value_type="numeric",
        required=True,
        description="Comparable numeric metric received from external evidence.",
        metric_direction="higher_is_better",
        units="percent",
        comparability_group="quality",
        source_evidence_label="External result file",
        display_priority=10,
        limitations_note="Display delta only; do not decide a global outcome.",
    ))

    db_session.add(arena)
    db_session.commit()
    db_session.refresh(arena)

    assert len(arena.expected_result_fields) == 1
    field = arena.expected_result_fields[0]
    assert field.arena_record_id == arena.id
    assert field.value_type == "numeric"
    assert field.metric_direction == "higher_is_better"


def test_enum_constraints_accept_only_generic_values(db_session):
    assert "benchmark" in ARENA_TYPES
    assert "ready" in ARENA_STATUSES
    assert "organization" in ARENA_VISIBILITIES
    assert "manual_score_entry" in EVIDENCE_TYPES
    assert "categorical" in EXPECTED_RESULT_VALUE_TYPES
    assert "not_comparable" in METRIC_DIRECTIONS

    db_session.add(make_arena(arena_type="specific_platform"))
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()

    arena = make_arena()
    db_session.add(arena)
    db_session.commit()

    db_session.add(EvidenceRequirement(
        tenant_id="tenant_1",
        arena_record_id=arena.id,
        evidence_label="Invalid evidence",
        evidence_type="automated_platform_action",
    ))
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()

    db_session.add(ExpectedResultField(
        tenant_id="tenant_1",
        arena_record_id=arena.id,
        field_label="Invalid result",
        value_type="provider_result",
        metric_direction="not_comparable",
    ))
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()


def test_forbidden_execution_platform_fields_are_absent_from_arena_models():
    forbidden_parts = [
        ("connector", "id"),
        ("adapter", "id"),
        ("runner", "id"),
        ("endpoint", "url"),
        ("web", "hook_url"),
        ("api", "token"),
        ("cred", "ential"),
        ("cred", "ential_status"),
        ("platform", "submission_id"),
        ("official", "score"),
        ("official", "score_verified"),
        ("official", "ranking"),
        ("native", "integration_enabled"),
        ("model", "invocation_config"),
        ("judge", "prompt"),
        ("scoring", "formula"),
        ("scoring", "engine"),
        ("winner", "engine"),
        ("execution", "command"),
        ("docker", "command"),
        ("submission", "command"),
        ("platform", "api_status"),
        ("leaderboard", "validation_status"),
    ]
    forbidden_names = {"_".join(parts) for parts in forbidden_parts}

    for model in (ArenaRecord, EvidenceRequirement, ExpectedResultField):
        column_names = set(model.__table__.columns.keys())
        assert forbidden_names.isdisjoint(column_names)
        assert forbidden_names.isdisjoint(set(dir(model)))


def test_arena_record_is_standalone_without_manifest_dependency(db_session):
    deferred_manifest_column = "_".join(("source", "manifest", "id"))
    assert deferred_manifest_column not in ArenaRecord.__table__.columns
    assert not hasattr(ArenaRecord, "_".join(("source", "manifest")))

    arena = make_arena(name="Standalone Arena")
    db_session.add(arena)
    db_session.commit()

    stored = db_session.query(ArenaRecord).filter_by(name="Standalone Arena").one()
    assert stored.id
    assert stored.tenant_id == "tenant_1"

def test_deleting_arena_record_deletes_only_its_child_records(db_session):
    arena_to_delete = make_arena(id="arena_delete", name="Arena To Delete")
    arena_to_keep = make_arena(id="arena_keep", name="Arena To Keep")

    arena_to_delete.evidence_requirements.append(EvidenceRequirement(
        tenant_id="tenant_1",
        evidence_label="Delete evidence",
        evidence_type="text_note",
    ))
    arena_to_delete.expected_result_fields.append(ExpectedResultField(
        tenant_id="tenant_1",
        field_label="Delete result",
        value_type="text",
        metric_direction="not_comparable",
    ))
    arena_to_keep.evidence_requirements.append(EvidenceRequirement(
        tenant_id="tenant_1",
        evidence_label="Keep evidence",
        evidence_type="reviewer_note",
    ))
    arena_to_keep.expected_result_fields.append(ExpectedResultField(
        tenant_id="tenant_1",
        field_label="Keep result",
        value_type="categorical",
        metric_direction="neutral",
    ))

    db_session.add_all([arena_to_delete, arena_to_keep])
    db_session.commit()

    db_session.delete(arena_to_delete)
    db_session.commit()

    assert db_session.query(ArenaRecord).filter_by(id="arena_delete").one_or_none() is None
    assert db_session.query(EvidenceRequirement).filter_by(arena_record_id="arena_delete").all() == []
    assert db_session.query(ExpectedResultField).filter_by(arena_record_id="arena_delete").all() == []

    kept_arena = db_session.query(ArenaRecord).filter_by(id="arena_keep").one()
    assert [item.evidence_label for item in kept_arena.evidence_requirements] == ["Keep evidence"]
    assert [item.field_label for item in kept_arena.expected_result_fields] == ["Keep result"]

def test_arena_record_tenant_isolation_relationships(db_session):
    arena = make_arena(id="arena_1")
    db_session.add(arena)
    db_session.commit()

    tenant_one_records = db_session.query(ArenaRecord).filter_by(tenant_id="tenant_1").all()
    tenant_two_records = db_session.query(ArenaRecord).filter_by(tenant_id="tenant_2").all()
    assert [record.id for record in tenant_one_records] == ["arena_1"]
    assert tenant_two_records == []

    db_session.add(EvidenceRequirement(
        tenant_id="tenant_2",
        arena_record_id="arena_1",
        evidence_label="Cross tenant evidence",
        evidence_type="text_note",
    ))
    with pytest.raises(IntegrityError):
        db_session.commit()
