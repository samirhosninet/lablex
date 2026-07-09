import os
import tempfile
import uuid

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from src.core.database import Base, get_db
from src.main import app
from src.middleware.scoping import get_current_user_membership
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


TEST_DB_FILE = os.path.join(tempfile.gettempdir(), f"lablex_arena_readiness_api_{uuid.uuid4().hex}.db")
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
    db.add_all([
        Tenant(id="tenant_ready_api_1", name="Readiness API Tenant One"),
        Tenant(id="tenant_ready_api_2", name="Readiness API Tenant Two"),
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


@pytest.fixture(scope="function")
def client(db_session):
    def override_db():
        return db_session

    app.dependency_overrides[get_db] = override_db
    app.dependency_overrides[get_current_user_membership] = lambda: ("user_ready_api", "tenant_ready_api_1", "admin")
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def authenticate_as_tenant(tenant_id, user_id="user_ready_api", role="admin"):
    app.dependency_overrides[get_current_user_membership] = lambda: (user_id, tenant_id, role)


def valid_payload(**overrides):
    payload = {
        "name": "Metadata Readiness API Arena",
        "arena_type": "benchmark",
        "source_name": "User supplied reference",
        "source_reference": "https://example.test/reference",
        "description": "Metadata used to prepare later evidence collection.",
        "compatibility_notes": {"participant_profile": "generic participant"},
        "governance_metadata": {"review_level": "standard"},
        "visibility": "team",
        "status": "draft",
        "evidence_requirements": [
            {
                "evidence_label": "Result file",
                "evidence_type": "file_reference",
                "required": True,
                "manual_evidence_mode": True,
                "source_reference_required": True,
                "display_order": 1,
            }
        ],
        "expected_result_fields": [
            {
                "field_label": "Accuracy",
                "value_type": "numeric",
                "required": True,
                "metric_direction": "higher_is_better",
                "comparability_group": "quality",
                "display_priority": 1,
            }
        ],
    }
    data = dict(payload)
    data.update(overrides)
    return data


def create_arena(client, **overrides):
    response = client.post("/api/v1/arena-records", json=valid_payload(**overrides))
    assert response.status_code == 201, response.text
    return response.json()


def assert_readiness_shape(body):
    assert set(body.keys()) == {
        "status",
        "blockers",
        "warnings",
        "info",
        "comparable",
        "can_create_session_shell",
    }
    assert body["status"] in {"ready", "incomplete", "blocked", "archived"}
    assert isinstance(body["blockers"], list)
    assert isinstance(body["warnings"], list)
    assert isinstance(body["info"], list)
    assert isinstance(body["comparable"], bool)
    assert isinstance(body["can_create_session_shell"], bool)


def forbidden_field_names():
    parts = [
        ("connector", "id"),
        ("adapter", "id"),
        ("runner", "id"),
        ("endpoint", "url"),
        ("web", "hook", "url"),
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
        ("winner",),
        ("winner", "engine"),
        ("execution", "command"),
        ("docker", "command"),
        ("submission", "command"),
        ("platform", "api_status"),
        ("leader", "board", "validation_status"),
        ("source", "manifest", "id"),
    ]
    return {"_".join(part) for part in parts}



def forbidden_governance_phrases():
    parts = [
        ("external", "platform", "executed"),
        ("official", "score", "verified"),
        ("platform", "submission", "completed"),
        ("model", "judged"),
        ("winner", "determined"),
        ("benchmark", "completed"),
        ("connector", "executed"),
        ("adapter", "configured"),
        ("runner", "launched"),
        ("endpoint", "connected"),
        ("evidence", "ingested", "automatically"),
        ("source", "manifest", "id"),
    ]
    return [" ".join(part) for part in parts]


def assert_safe_readiness_event(event, arena_id):
    assert event is not None
    assert event.action == "arena_readiness_reviewed"
    assert event.resource_type == "arena_record"
    assert event.resource_id == arena_id
    assert event.details["event_summary"] == "Readiness Check reviewed"
    rendered = f"{event.action} {event.resource_type} {event.details}".casefold()
    for phrase in forbidden_governance_phrases():
        assert phrase not in rendered
    assert "tenant_ready_api_" not in rendered
    assert "".join(("cred", "ential")) not in rendered
def assert_no_forbidden_keys(value):
    blocked = forbidden_field_names()
    if isinstance(value, dict):
        assert blocked.isdisjoint(value.keys())
        for item in value.values():
            assert_no_forbidden_keys(item)
    elif isinstance(value, list):
        for item in value:
            assert_no_forbidden_keys(item)


def assert_no_forbidden_copy(body):
    rendered = " ".join(
        [body["status"]]
        + body["blockers"]
        + body["warnings"]
        + body["info"]
        + [str(body["comparable"]), str(body["can_create_session_shell"])]
    ).casefold()
    blocked = [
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
        " ".join(("official", "ranking")),
        " ".join(("leader", "board", "verified")),
    ]
    for phrase in blocked:
        assert phrase not in rendered


def test_readiness_route_returns_ready_result_for_valid_arena(client):
    created = create_arena(client)

    response = client.get(f"/api/v1/arena-records/{created['id']}/readiness")

    assert response.status_code == 200
    body = response.json()
    assert_readiness_shape(body)
    assert body["status"] == "ready"
    assert body["blockers"] == []
    assert body["comparable"] is True
    assert body["can_create_session_shell"] is True
    assert_no_forbidden_keys(body)
    assert_no_forbidden_copy(body)


def test_readiness_route_returns_blockers_for_incomplete_arena(client):
    created = create_arena(
        client,
        source_reference=None,
        description=None,
        evidence_requirements=[],
        expected_result_fields=[],
    )

    response = client.get(f"/api/v1/arena-records/{created['id']}/readiness")

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "incomplete"
    assert "Description required. Explain what is being evaluated." in body["blockers"]
    assert "Missing evidence requirements. Add what proof should be collected later." in body["blockers"]
    assert "Expected metrics required before session setup." in body["blockers"]
    assert "Source reference needed for this Arena type." in body["blockers"]
    assert body["can_create_session_shell"] is False
    assert_no_forbidden_keys(body)
    assert_no_forbidden_copy(body)


def test_readiness_route_rejects_cross_tenant_access_without_leak(client):
    created = create_arena(client, name="Tenant One Readiness Arena")

    authenticate_as_tenant("tenant_ready_api_2", user_id="user_ready_api_2")
    response = client.get(f"/api/v1/arena-records/{created['id']}/readiness")

    assert response.status_code == 404
    assert created["id"] not in response.text
    assert created["name"] not in response.text
    assert "tenant_ready_api_1" not in response.text
    assert "tenant_ready_api_2" not in response.text


def test_readiness_route_has_no_side_effects_or_arena_mutation(client, db_session):
    created = create_arena(client)
    arena = db_session.query(ArenaRecord).filter(ArenaRecord.id == created["id"]).one()
    before_counts = {
        "runspecs": db_session.query(RunSpec).count(),
        "tool_runs": db_session.query(ToolRun).count(),
        "raw_results": db_session.query(RawResult).count(),
        "normalized_results": db_session.query(NormalizedResult).count(),
        "comparisons": db_session.query(Comparison).count(),
        "audit_events": db_session.query(AuditEvent).count(),
        "evidence_requirements": db_session.query(EvidenceRequirement).count(),
        "expected_result_fields": db_session.query(ExpectedResultField).count(),
        "arena_records": db_session.query(ArenaRecord).count(),
    }
    before_values = {
        "name": arena.name,
        "status": arena.status,
        "updated_at": arena.updated_at,
        "archived_at": arena.archived_at,
        "description": arena.description,
    }

    response = client.get(f"/api/v1/arena-records/{created['id']}/readiness")

    assert response.status_code == 200
    db_session.expire_all()
    stored = db_session.query(ArenaRecord).filter(ArenaRecord.id == created["id"]).one()
    assert stored.name == before_values["name"]
    assert stored.status == before_values["status"]
    assert stored.updated_at == before_values["updated_at"]
    assert stored.archived_at == before_values["archived_at"]
    assert stored.description == before_values["description"]
    assert db_session.query(RunSpec).count() == before_counts["runspecs"]
    assert db_session.query(ToolRun).count() == before_counts["tool_runs"]
    assert db_session.query(RawResult).count() == before_counts["raw_results"]
    assert db_session.query(NormalizedResult).count() == before_counts["normalized_results"]
    assert db_session.query(Comparison).count() == before_counts["comparisons"]
    assert db_session.query(AuditEvent).count() == before_counts["audit_events"] + 1
    assert db_session.query(EvidenceRequirement).count() == before_counts["evidence_requirements"]
    assert db_session.query(ExpectedResultField).count() == before_counts["expected_result_fields"]
    assert db_session.query(ArenaRecord).count() == before_counts["arena_records"]


def test_readiness_route_returns_no_deferred_or_platform_specific_fields(client):
    created = create_arena(client)
    deferred_field = "_".join(("source", "manifest", "id"))

    response = client.get(f"/api/v1/arena-records/{created['id']}/readiness")

    assert response.status_code == 200
    body = response.json()
    assert deferred_field not in response.text
    assert_no_forbidden_keys(body)
    assert_no_forbidden_copy(body)

def test_readiness_reviewed_governance_event_wording_is_safe(client, db_session):
    created = create_arena(client)

    response = client.get(f"/api/v1/arena-records/{created['id']}/readiness")

    assert response.status_code == 200
    event = db_session.query(AuditEvent).filter(
        AuditEvent.action == "arena_readiness_reviewed",
        AuditEvent.resource_id == created["id"],
    ).one()
    assert_safe_readiness_event(event, created["id"])
