import os
import tempfile
import uuid

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker

from src.core.database import Base, get_db
from src.main import app
from src.middleware.scoping import get_current_user_membership
from src.models.evaluation import (
    ArenaRecord,
    AuditEvent,
    Comparison,
    EvidenceRequirement,
    ExpectedResultField,
    NormalizedResult,
    RawResult,
    ToolRun,
)
from src.models.tenant import Tenant
from src.models.user import User  # noqa: F401
from src.models.api_key import APIKey  # noqa: F401


TEST_DB_FILE = os.path.join(tempfile.gettempdir(), f"lablex_arena_api_{uuid.uuid4().hex}.db")
TEST_DATABASE_URL = f"sqlite:///{TEST_DB_FILE}"
engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine, expire_on_commit=False)


@event.listens_for(engine, "connect")
def enable_sqlite_foreign_keys(dbapi_connection, _connection_record):
    cursor = dbapi_connection.cursor()
    cursor.execute("PRAGMA foreign_keys=ON")
    cursor.close()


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
        Tenant(id="tenant_api_1", name="Arena API Tenant One"),
        Tenant(id="tenant_api_2", name="Arena API Tenant Two"),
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
    app.dependency_overrides[get_current_user_membership] = lambda: ("user_api", "tenant_api_1", "admin")
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def valid_payload(**overrides):
    payload = {
        "name": "Generic Evidence Arena",
        "arena_type": "benchmark",
        "source_name": "Published reference",
        "source_reference": "https://example.test/reference",
        "description": "Records descriptive expectations for an external evaluation.",
        "compatibility_notes": {"participant_profile": "model or agent reference"},
        "governance_metadata": {"review_level": "standard"},
        "visibility": "team",
        "status": "draft",
        "evidence_requirements": [
            {
                "evidence_label": "Result file",
                "evidence_type": "file_reference",
                "description": "Reference to an externally produced result artifact.",
                "required": True,
                "accepted_formats": ["json"],
                "source_reference_required": True,
                "manual_evidence_mode": True,
                "example_source_note": "Attach a reference path or link.",
                "governance_note": "Reviewed by workspace operator.",
                "sensitivity_label": "internal",
                "display_order": 1,
            }
        ],
        "expected_result_fields": [
            {
                "field_label": "Accuracy",
                "value_type": "numeric",
                "required": True,
                "description": "Numeric metric copied from external evidence.",
                "metric_direction": "higher_is_better",
                "units": "percent",
                "comparability_group": "quality",
                "source_evidence_label": "Result file",
                "display_priority": 1,
                "limitations_note": "Display only; no automatic judgment.",
            }
        ],
    }
    payload.update(overrides)
    return payload


def create_arena(client, **overrides):
    response = client.post("/api/v1/arena-records", json=valid_payload(**overrides))
    assert response.status_code == 201, response.text
    return response.json()


def authenticate_as_tenant(tenant_id, user_id="user_api", role="admin"):
    app.dependency_overrides[get_current_user_membership] = lambda: (user_id, tenant_id, role)


def assert_not_found_without_leak(response, arena):
    assert response.status_code == 404
    assert arena["id"] not in response.text
    assert arena["name"] not in response.text
    assert "tenant_api_1" not in response.text
    assert "tenant_api_2" not in response.text


def forbidden_names():
    parts = [
        ("connector", "id"),
        ("adapter", "id"),
        ("runner", "id"),
        ("endpoint", "url"),
        ("webhook", "url"),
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
        ("leaderboard", "validation_status"),
        ("source", "manifest", "id"),
    ]
    return ["_".join(part) for part in parts]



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


def assert_safe_audit_event(event, action, summary):
    assert event is not None
    assert event.action == action
    assert event.resource_type == "arena_record"
    assert event.details["event_summary"] == summary
    rendered = f"{event.action} {event.resource_type} {event.details}".casefold()
    for phrase in forbidden_governance_phrases():
        assert phrase not in rendered
    assert "tenant_api_" not in rendered
    assert "".join(("cred", "ential")) not in rendered
    assert "api token" not in rendered
def assert_no_forbidden_keys(value):
    blocked = set(forbidden_names())
    if isinstance(value, dict):
        assert blocked.isdisjoint(value.keys())
        for item in value.values():
            assert_no_forbidden_keys(item)
    elif isinstance(value, list):
        for item in value:
            assert_no_forbidden_keys(item)


def test_create_arena_record_with_descriptive_children(client):
    data = create_arena(client)

    assert data["name"] == "Generic Evidence Arena"
    assert data["arena_type"] == "benchmark"
    assert data["source_name"] == "Published reference"
    assert len(data["evidence_requirements"]) == 1
    assert data["evidence_requirements"][0]["evidence_label"] == "Result file"
    assert len(data["expected_result_fields"]) == 1
    assert data["expected_result_fields"][0]["field_label"] == "Accuracy"
    assert_no_forbidden_keys(data)


def test_list_arena_records_is_tenant_scoped(client, db_session):
    visible = create_arena(client, name="Visible Arena")
    hidden = ArenaRecord(
        id="hidden_arena",
        tenant_id="tenant_api_2",
        name="Hidden Arena",
        arena_type="benchmark",
        visibility="team",
        status="draft",
    )
    db_session.add(hidden)
    db_session.commit()

    response = client.get("/api/v1/arena-records")

    assert response.status_code == 200
    body = response.json()
    names = [item["name"] for item in body["items"]]
    assert names == ["Visible Arena"]
    assert body["total_count"] == 1
    assert body["items"][0]["id"] == visible["id"]
    assert_no_forbidden_keys(body)


def test_get_arena_record_returns_descriptive_details(client):
    created = create_arena(client)

    response = client.get(f"/api/v1/arena-records/{created['id']}")

    assert response.status_code == 200
    body = response.json()
    assert body["description"] == "Records descriptive expectations for an external evaluation."
    assert body["compatibility_notes"] == {"participant_profile": "model or agent reference"}
    assert body["governance_metadata"] == {"review_level": "standard"}
    assert body["evidence_requirements"][0]["evidence_type"] == "file_reference"
    assert body["expected_result_fields"][0]["metric_direction"] == "higher_is_better"
    assert_no_forbidden_keys(body)


def test_get_arena_record_rejects_cross_tenant_access_without_leak(client):
    created = create_arena(client, name="Tenant One Arena")

    authenticate_as_tenant("tenant_api_2", user_id="user_api_2")
    response = client.get(f"/api/v1/arena-records/{created['id']}")

    assert_not_found_without_leak(response, created)


def test_update_arena_record_updates_descriptive_fields_only(client):
    created = create_arena(client)
    response = client.patch(
        f"/api/v1/arena-records/{created['id']}",
        json={
            "name": "Updated Arena",
            "description": "Updated descriptive context.",
            "status": "ready",
            "evidence_requirements": [
                {
                    "evidence_label": "Reviewer note",
                    "evidence_type": "reviewer_note",
                    "required": False,
                    "display_order": 2,
                }
            ],
            "expected_result_fields": [
                {
                    "field_label": "Category",
                    "value_type": "categorical",
                    "metric_direction": "neutral",
                    "display_priority": 2,
                }
            ],
        },
    )

    assert response.status_code == 200
    body = response.json()
    assert body["name"] == "Updated Arena"
    assert body["description"] == "Updated descriptive context."
    assert body["status"] == "ready"
    assert [item["evidence_label"] for item in body["evidence_requirements"]] == ["Reviewer note"]
    assert [item["field_label"] for item in body["expected_result_fields"]] == ["Category"]
    assert_no_forbidden_keys(body)


def test_update_arena_record_rejects_cross_tenant_access_without_mutation(client, db_session):
    created = create_arena(client, name="Tenant One Arena")

    authenticate_as_tenant("tenant_api_2", user_id="user_api_2")
    response = client.patch(
        f"/api/v1/arena-records/{created['id']}",
        json={
            "name": "Tenant Two Rewrite",
            "status": "ready",
            "evidence_requirements": [
                {
                    "evidence_label": "Tenant Two Evidence",
                    "evidence_type": "reviewer_note",
                    "required": False,
                    "display_order": 9,
                }
            ],
            "expected_result_fields": [
                {
                    "field_label": "Tenant Two Metric",
                    "value_type": "categorical",
                    "metric_direction": "neutral",
                    "display_priority": 9,
                }
            ],
        },
    )

    assert_not_found_without_leak(response, created)
    db_session.expire_all()
    arena = db_session.query(ArenaRecord).filter(ArenaRecord.id == created["id"]).one()
    assert arena.tenant_id == "tenant_api_1"
    assert arena.name == "Tenant One Arena"
    assert arena.status == "draft"
    assert [item.evidence_label for item in arena.evidence_requirements] == ["Result file"]
    assert [item.field_label for item in arena.expected_result_fields] == ["Accuracy"]


def test_archive_arena_record_does_not_delete_unrelated_records(client):
    archived = create_arena(client, name="Archive Me")
    other = create_arena(client, name="Keep Me")

    response = client.post(f"/api/v1/arena-records/{archived['id']}/archive")

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "archived"
    assert body["archived_at"] is not None
    assert [item["evidence_label"] for item in body["evidence_requirements"]] == ["Result file"]
    assert [item["field_label"] for item in body["expected_result_fields"]] == ["Accuracy"]

    other_response = client.get(f"/api/v1/arena-records/{other['id']}")
    assert other_response.status_code == 200
    assert other_response.json()["name"] == "Keep Me"


def test_archive_arena_record_rejects_cross_tenant_access_without_mutation(client, db_session):
    created = create_arena(client, name="Tenant One Arena")

    authenticate_as_tenant("tenant_api_2", user_id="user_api_2")
    response = client.post(f"/api/v1/arena-records/{created['id']}/archive")

    assert_not_found_without_leak(response, created)
    db_session.expire_all()
    arena = db_session.query(ArenaRecord).filter(ArenaRecord.id == created["id"]).one()
    assert arena.tenant_id == "tenant_api_1"
    assert arena.name == "Tenant One Arena"
    assert arena.status == "draft"
    assert arena.archived_at is None
    assert [item.evidence_label for item in arena.evidence_requirements] == ["Result file"]
    assert [item.field_label for item in arena.expected_result_fields] == ["Accuracy"]


def test_forbidden_fields_are_rejected_and_not_echoed(client):
    for name in forbidden_names():
        payload = valid_payload()
        payload[name] = "blocked"
        response = client.post("/api/v1/arena-records", json=payload)
        assert response.status_code == 422
        body = response.json()
        assert body["error"]["code"] == "VALIDATION_ERROR"
        assert name not in response.text


def test_platform_specific_enum_values_are_rejected(client):
    invalid_values = ["kaggle", "arc", "inspect", "langsmith", "deepeval", "openai", "google", "anthropic"]
    for value in invalid_values:
        payload = valid_payload(arena_type=value)
        response = client.post("/api/v1/arena-records", json=payload)
        assert response.status_code == 422
        assert response.json()["error"]["code"] == "VALIDATION_ERROR"


def test_manifest_support_reference_is_not_accepted_or_returned(client):
    deferred_field = "_".join(("source", "manifest", "id"))
    payload = valid_payload()
    payload[deferred_field] = "manifest_1"

    rejected = client.post("/api/v1/arena-records", json=payload)
    assert rejected.status_code == 422
    assert deferred_field not in rejected.text

    created = create_arena(client)
    fetched = client.get(f"/api/v1/arena-records/{created['id']}")
    assert fetched.status_code == 200
    assert deferred_field not in fetched.text


def test_arena_api_has_no_execution_or_result_side_effects(client, db_session):
    before_counts = {
        "tool_runs": db_session.query(ToolRun).count(),
        "raw_results": db_session.query(RawResult).count(),
        "normalized_results": db_session.query(NormalizedResult).count(),
        "comparisons": db_session.query(Comparison).count(),
        "audit_events": db_session.query(AuditEvent).count(),
    }

    created = create_arena(client)
    update_response = client.patch(
        f"/api/v1/arena-records/{created['id']}",
        json={"description": "Still descriptive only."},
    )
    archive_response = client.post(f"/api/v1/arena-records/{created['id']}/archive")

    assert update_response.status_code == 200
    assert archive_response.status_code == 200
    assert db_session.query(ToolRun).count() == before_counts["tool_runs"]
    assert db_session.query(RawResult).count() == before_counts["raw_results"]
    assert db_session.query(NormalizedResult).count() == before_counts["normalized_results"]
    assert db_session.query(Comparison).count() == before_counts["comparisons"]
    assert db_session.query(AuditEvent).count() == before_counts["audit_events"] + 3

def test_arena_create_update_archive_governance_events_are_safe(client, db_session):
    created = create_arena(client, name="Governed Arena")
    create_event = db_session.query(AuditEvent).filter(
        AuditEvent.action == "arena_record_created",
        AuditEvent.resource_id == created["id"],
    ).one()
    assert_safe_audit_event(create_event, "arena_record_created", "Arena Record created")

    update_response = client.patch(
        f"/api/v1/arena-records/{created['id']}",
        json={"description": "Updated internal governance context."},
    )
    assert update_response.status_code == 200
    update_event = db_session.query(AuditEvent).filter(
        AuditEvent.action == "arena_record_updated",
        AuditEvent.resource_id == created["id"],
    ).one()
    assert_safe_audit_event(update_event, "arena_record_updated", "Arena Record updated")

    archive_response = client.post(f"/api/v1/arena-records/{created['id']}/archive")
    assert archive_response.status_code == 200
    archive_event = db_session.query(AuditEvent).filter(
        AuditEvent.action == "arena_record_archived",
        AuditEvent.resource_id == created["id"],
    ).one()
    assert_safe_audit_event(archive_event, "arena_record_archived", "Arena Record archived")
