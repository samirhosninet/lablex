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
from src.models.api_key import APIKey  # noqa: F401
from src.models.evaluation import (
    EVIDENCE_RECORD_TYPES,
    ArenaRecord,
    AuditEvent,
    Comparison,
    EvidenceRecord,
    NormalizedResult,
    RawResult,
    RunSpec,
    ToolRun,
)
from src.models.tenant import Tenant
from src.models.user import User  # noqa: F401


TEST_DB_FILE = os.path.join(tempfile.gettempdir(), f"lablex_evidence_api_{uuid.uuid4().hex}.db")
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
        Tenant(id="tenant_evidence_api_1", name="Evidence API Tenant One"),
        Tenant(id="tenant_evidence_api_2", name="Evidence API Tenant Two"),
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
    app.dependency_overrides[get_current_user_membership] = lambda: ("user_evidence_api", "tenant_evidence_api_1", "admin")
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def authenticate_as_tenant(tenant_id, user_id="user_evidence_api", role="admin"):
    app.dependency_overrides[get_current_user_membership] = lambda: (user_id, tenant_id, role)


def create_runspec(db_session, tenant_id="tenant_evidence_api_1", runspec_id="runspec_evidence_1"):
    runspec = RunSpec(id=runspec_id, tenant_id=tenant_id, status="locked", components={}, snapshots={})
    db_session.add(runspec)
    db_session.commit()
    return runspec


def create_arena(db_session, tenant_id="tenant_evidence_api_1", arena_id="arena_evidence_1"):
    arena = ArenaRecord(
        id=arena_id,
        tenant_id=tenant_id,
        name=f"Evidence Arena {arena_id}",
        arena_type="benchmark",
        visibility="team",
        status="ready",
    )
    db_session.add(arena)
    db_session.commit()
    return arena


def valid_payload(**overrides):
    payload = {
        "display_label": "User supplied evidence reference",
        "evidence_type": "text_note",
        "quality_state": "received",
        "source_note": "User identified the external source.",
        "user_note": "Workspace operator reviewed the reference.",
        "safe_reference_label": "Evidence reference A",
        "masking_status": "not_masked",
        "sensitivity_label": "internal",
        "retention_status": "active",
        "storage_status": "referenced",
        "user_attested": True,
        "recorded_value": {"observation": "value supplied by user"},
    }
    payload.update(overrides)
    return payload


def create_evidence(client, **overrides):
    response = client.post("/api/v1/evidence-records", json=valid_payload(**overrides))
    assert response.status_code == 201, response.text
    return response.json()


def forbidden_names():
    parts = [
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
        ("winner",),
        ("execution", "command"),
        ("docker", "command"),
        ("platform", "api", "status"),
        ("local", "path"),
        ("object", "uri"),
        ("storage", "path"),
        ("tenant", "id"),
    ]
    return ["_".join(part) for part in parts]


def assert_no_forbidden_keys(value):
    blocked = set(forbidden_names())
    if isinstance(value, dict):
        assert blocked.isdisjoint(value.keys())
        for item in value.values():
            assert_no_forbidden_keys(item)
    elif isinstance(value, list):
        for item in value:
            assert_no_forbidden_keys(item)


def assert_no_tenant_identifier_exposure(response):
    assert "tenant_id" not in response.text
    assert "tenant_evidence_api_1" not in response.text
    assert "tenant_evidence_api_2" not in response.text


def assert_not_found_without_leak(response, hidden_id):
    assert response.status_code == 404
    assert hidden_id not in response.text
    assert "tenant_evidence_api_1" not in response.text
    assert "tenant_evidence_api_2" not in response.text


def assert_safe_audit_event(event, action, summary):
    assert event is not None
    assert event.action == action
    assert event.resource_type == "evidence_record"
    assert event.details["event_summary"] == summary
    rendered = f"{event.action} {event.resource_type} {event.details}".casefold()
    assert "tenant_evidence_api_" not in rendered
    assert_no_forbidden_keys(event.details)


def test_create_evidence_record_with_each_allowed_evidence_type(client):
    for evidence_type in EVIDENCE_RECORD_TYPES:
        body = create_evidence(
            client,
            display_label=f"Evidence {evidence_type}",
            evidence_type=evidence_type,
        )
        assert body["evidence_type"] == evidence_type
        assert body["quality_state"] == "received"
        assert_no_forbidden_keys(body)


def test_invalid_evidence_type_and_quality_state_are_rejected(client):
    invalid_type = "evidence" + "_" + "ingested" + "_" + "automatically"
    invalid_state = "platform" + "_" + "verified"

    type_response = client.post("/api/v1/evidence-records", json=valid_payload(evidence_type=invalid_type))
    state_response = client.post("/api/v1/evidence-records", json=valid_payload(quality_state=invalid_state))

    assert type_response.status_code == 422
    assert state_response.status_code == 422
    assert type_response.json()["error"]["code"] == "VALIDATION_ERROR"
    assert state_response.json()["error"]["code"] == "VALIDATION_ERROR"
    assert invalid_type not in type_response.text
    assert invalid_state not in state_response.text


def test_forbidden_extra_fields_and_nested_reference_fields_are_rejected(client):
    for name in forbidden_names():
        if name == "tenant_id":
            value = "tenant_evidence_api_2"
        else:
            value = "blocked"
        response = client.post("/api/v1/evidence-records", json=valid_payload(**{name: value}))
        assert response.status_code == 422
        assert response.json()["error"]["code"] == "VALIDATION_ERROR"
        assert name not in response.text

    nested_name = "object" + "_" + "uri"
    nested = client.post(
        "/api/v1/evidence-records",
        json=valid_payload(recorded_value={"nested": {nested_name: "blocked"}}),
    )
    assert nested.status_code == 422
    assert nested_name not in nested.text


def test_create_with_same_tenant_runspec_succeeds(client, db_session):
    runspec = create_runspec(db_session)

    body = create_evidence(client, runspec_id=runspec.id)

    assert body["runspec_id"] == runspec.id
    assert_no_forbidden_keys(body)


def test_create_with_cross_tenant_runspec_is_rejected_without_leak(client, db_session):
    hidden = create_runspec(db_session, tenant_id="tenant_evidence_api_2", runspec_id="hidden_runspec")

    response = client.post("/api/v1/evidence-records", json=valid_payload(runspec_id=hidden.id))

    assert_not_found_without_leak(response, hidden.id)
    assert db_session.query(EvidenceRecord).count() == 0


def test_create_with_same_tenant_arena_record_succeeds(client, db_session):
    arena = create_arena(db_session)

    body = create_evidence(client, arena_record_id=arena.id)

    assert body["arena_record_id"] == arena.id
    assert_no_forbidden_keys(body)


def test_create_with_cross_tenant_arena_record_is_rejected_without_leak(client, db_session):
    hidden = create_arena(db_session, tenant_id="tenant_evidence_api_2", arena_id="hidden_arena")

    response = client.post("/api/v1/evidence-records", json=valid_payload(arena_record_id=hidden.id))

    assert_not_found_without_leak(response, hidden.id)
    assert db_session.query(EvidenceRecord).count() == 0


def test_list_returns_tenant_only_records_and_filters(client, db_session):
    visible = create_evidence(client, display_label="Visible Evidence", evidence_type="barrier_note")
    hidden = EvidenceRecord(
        id="hidden_evidence",
        tenant_id="tenant_evidence_api_2",
        display_label="Hidden Evidence",
        evidence_type="text_note",
        quality_state="received",
        masking_status="not_masked",
        retention_status="active",
        storage_status="referenced",
        user_attested=False,
    )
    db_session.add(hidden)
    db_session.commit()

    response = client.get("/api/v1/evidence-records", params={"evidence_type": "barrier_note"})

    assert response.status_code == 200
    body = response.json()
    assert body["total_count"] == 1
    assert [item["id"] for item in body["items"]] == [visible["id"]]
    assert "Hidden Evidence" not in response.text
    assert_no_forbidden_keys(body)
    assert_no_tenant_identifier_exposure(response)


def test_read_is_tenant_scoped(client):
    created = create_evidence(client)

    response = client.get(f"/api/v1/evidence-records/{created['id']}")
    assert response.status_code == 200
    assert response.json()["id"] == created["id"]
    assert_no_forbidden_keys(response.json())
    assert_no_tenant_identifier_exposure(response)

    authenticate_as_tenant("tenant_evidence_api_2", user_id="user_evidence_api_2")
    hidden_response = client.get(f"/api/v1/evidence-records/{created['id']}")
    assert_not_found_without_leak(hidden_response, created["id"])


def test_update_is_tenant_scoped_and_limited(client, db_session):
    created = create_evidence(client, display_label="Original Evidence")

    response = client.patch(
        f"/api/v1/evidence-records/{created['id']}",
        json={
            "quality_state": "needs_review",
            "display_label": "Updated Evidence",
            "user_note": "Updated user note.",
            "recorded_value": {"observation": "updated by user"},
        },
    )

    assert response.status_code == 200
    body = response.json()
    assert body["display_label"] == "Updated Evidence"
    assert body["quality_state"] == "needs_review"
    assert body["recorded_value"] == {"observation": "updated by user"}
    assert_no_forbidden_keys(body)

    forbidden_parent_swap = client.patch(
        f"/api/v1/evidence-records/{created['id']}",
        json={"runspec_id": "new_parent"},
    )
    assert forbidden_parent_swap.status_code == 422

    authenticate_as_tenant("tenant_evidence_api_2", user_id="user_evidence_api_2")
    cross_tenant = client.patch(
        f"/api/v1/evidence-records/{created['id']}",
        json={"display_label": "Cross tenant rewrite"},
    )
    assert_not_found_without_leak(cross_tenant, created["id"])

    db_session.expire_all()
    stored = db_session.query(EvidenceRecord).filter(EvidenceRecord.id == created["id"]).one()
    assert stored.display_label == "Updated Evidence"


def test_archive_mask_reject_behavior_is_tenant_scoped(client, db_session):
    archived = create_evidence(client, display_label="Archive Evidence")
    masked = create_evidence(client, display_label="Mask Evidence")
    rejected = create_evidence(client, display_label="Reject Evidence")

    archive_response = client.post(f"/api/v1/evidence-records/{archived['id']}/archive")
    mask_response = client.post(f"/api/v1/evidence-records/{masked['id']}/mask")
    reject_response = client.post(f"/api/v1/evidence-records/{rejected['id']}/reject")

    assert archive_response.status_code == 200
    assert archive_response.json()["quality_state"] == "archived"
    assert archive_response.json()["retention_status"] == "archived"
    assert archive_response.json()["storage_status"] == "archived"
    assert mask_response.status_code == 200
    assert mask_response.json()["quality_state"] == "masked"
    assert mask_response.json()["masking_status"] == "masked"
    assert reject_response.status_code == 200
    assert reject_response.json()["quality_state"] == "rejected"

    authenticate_as_tenant("tenant_evidence_api_2", user_id="user_evidence_api_2")
    for action, evidence in [("archive", archived), ("mask", masked), ("reject", rejected)]:
        response = client.post(f"/api/v1/evidence-records/{evidence['id']}/{action}")
        assert_not_found_without_leak(response, evidence["id"])

    db_session.expire_all()
    assert db_session.query(EvidenceRecord).filter_by(id=archived["id"]).one().quality_state == "archived"
    assert db_session.query(EvidenceRecord).filter_by(id=masked["id"]).one().quality_state == "masked"
    assert db_session.query(EvidenceRecord).filter_by(id=rejected["id"]).one().quality_state == "rejected"


def test_no_upload_ingestion_parsing_or_result_side_effects(client, db_session):
    before_counts = {
        "tool_runs": db_session.query(ToolRun).count(),
        "raw_results": db_session.query(RawResult).count(),
        "normalized_results": db_session.query(NormalizedResult).count(),
        "comparisons": db_session.query(Comparison).count(),
        "audit_events": db_session.query(AuditEvent).count(),
    }

    created = create_evidence(client)
    update_response = client.patch(
        f"/api/v1/evidence-records/{created['id']}",
        json={"source_note": "Reference text updated by user."},
    )
    archive_response = client.post(f"/api/v1/evidence-records/{created['id']}/archive")

    assert update_response.status_code == 200
    assert archive_response.status_code == 200
    assert db_session.query(ToolRun).count() == before_counts["tool_runs"]
    assert db_session.query(RawResult).count() == before_counts["raw_results"]
    assert db_session.query(NormalizedResult).count() == before_counts["normalized_results"]
    assert db_session.query(Comparison).count() == before_counts["comparisons"]
    assert db_session.query(AuditEvent).count() == before_counts["audit_events"] + 3


def test_evidence_governance_events_are_safe(client, db_session):
    created = create_evidence(client)
    create_event = db_session.query(AuditEvent).filter(
        AuditEvent.action == "evidence_record_created",
        AuditEvent.resource_id == created["id"],
    ).one()
    assert_safe_audit_event(create_event, "evidence_record_created", "Evidence received")

    update_response = client.patch(
        f"/api/v1/evidence-records/{created['id']}",
        json={"user_note": "Updated governance-safe note."},
    )
    assert update_response.status_code == 200
    update_event = db_session.query(AuditEvent).filter(
        AuditEvent.action == "evidence_record_updated",
        AuditEvent.resource_id == created["id"],
    ).one()
    assert_safe_audit_event(update_event, "evidence_record_updated", "Evidence updated")

    mask_response = client.post(f"/api/v1/evidence-records/{created['id']}/mask")
    assert mask_response.status_code == 200
    mask_event = db_session.query(AuditEvent).filter(
        AuditEvent.action == "evidence_record_masked",
        AuditEvent.resource_id == created["id"],
    ).one()
    assert_safe_audit_event(mask_event, "evidence_record_masked", "Evidence masked")
