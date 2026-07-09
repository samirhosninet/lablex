import json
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
from src.models.evaluation import AuditEvent, EvidenceRecord, RunSpec, ToolRun
from src.models.tenant import Tenant
from src.models.user import User  # noqa: F401

TEST_DB_FILE = os.path.join(tempfile.gettempdir(), f"lablex_governance_events_{uuid.uuid4().hex}.db")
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
        Tenant(id="tenant_governance_1", name="Governance Tenant One"),
        Tenant(id="tenant_governance_2", name="Governance Tenant Two"),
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
    app.dependency_overrides[get_current_user_membership] = lambda: ("user_governance_1", "tenant_governance_1", "admin")
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def authenticate_as_tenant(tenant_id, user_id="user_governance_1", role="admin"):
    app.dependency_overrides[get_current_user_membership] = lambda: (user_id, tenant_id, role)


def evidence_payload(**overrides):
    payload = {
        "display_label": "Governance evidence reference",
        "evidence_type": "manual_result_value",
        "quality_state": "received",
        "source_note": "User supplied source note.",
        "user_note": "User supplied note.",
        "safe_reference_label": "Reference label present",
        "masking_status": "not_masked",
        "sensitivity_label": "internal",
        "retention_status": "active",
        "storage_status": "referenced",
        "user_attested": True,
        "recorded_value": {"recorded": "value"},
    }
    payload.update(overrides)
    return payload


def create_evidence(client, **overrides):
    response = client.post("/api/v1/evidence-records", json=evidence_payload(**overrides))
    assert response.status_code == 201, response.text
    return response.json()


def event_for(db_session, action, resource_id=None):
    query = db_session.query(AuditEvent).filter(AuditEvent.action == action)
    if resource_id is not None:
        query = query.filter(AuditEvent.resource_id == resource_id)
    return query.order_by(AuditEvent.timestamp.desc()).first()


FORBIDDEN_DETAIL_FIELDS = {
    "tenant_id",
    "actor_id",
    "resource_id",
    "run_id",
    "raw_recorded_value",
    "recorded_value",
    "raw_evidence_payload",
    "local_path",
    "object_uri",
    "storage_uri",
    "storage_path",
    "credential",
    "api_token",
    "webhook_url",
    "endpoint_url",
    "connector_id",
    "adapter_id",
    "runner_id",
    "platform_submission_id",
    "official_score",
    "official_ranking",
    "judge_prompt",
    "scoring_formula",
    "scoring_engine",
    "model_invocation_config",
    "winner",
    "best_model",
}

FORBIDDEN_MEANING_PARTS = [
    ("external", "platform", "executed"),
    ("evidence", "ingested", "automatically"),
    ("official", "score", "verified"),
    ("platform", "submission", "completed"),
    ("benchmark", "completed"),
    ("model", "judged"),
    ("winner", "determined"),
    ("platform", "score", "verified"),
    ("certified", "result"),
    ("verified", "result"),
    ("official", "ranking", "confirmed"),
]


def assert_safe_details(details, expected_fields):
    assert set(details.keys()) == expected_fields
    assert FORBIDDEN_DETAIL_FIELDS.isdisjoint(details.keys())
    rendered = json.dumps(details, sort_keys=True).casefold()
    for phrase in [" ".join(parts) for parts in FORBIDDEN_MEANING_PARTS]:
        assert phrase not in rendered
    for raw_value in ["tenant_governance_", "local://", "minio://", "s3://", "D:\\", "/tmp/", "secret", "token"]:
        assert raw_value.casefold() not in rendered


def assert_evidence_event(event, action, summary, state):
    assert event is not None
    assert event.action == action
    assert event.resource_type == "evidence_record"
    expected_fields = {
        "event_summary",
        "evidence_type",
        "quality_state",
        "masking_status",
        "retention_status",
        "storage_status",
        "sensitivity_label",
        "user_attested",
        "safe_reference_label_present",
        "has_recorded_value",
    }
    assert_safe_details(event.details, expected_fields)
    assert event.details == {
        "event_summary": summary,
        "evidence_type": "manual_result_value",
        "quality_state": state["quality_state"],
        "masking_status": state["masking_status"],
        "retention_status": state["retention_status"],
        "storage_status": state["storage_status"],
        "sensitivity_label": "internal",
        "user_attested": True,
        "safe_reference_label_present": True,
        "has_recorded_value": True,
    }


def test_evidence_lifecycle_governance_events_have_safe_details(client, db_session):
    created = create_evidence(client)
    assert_evidence_event(
        event_for(db_session, "evidence_record_created", created["id"]),
        "evidence_record_created",
        "Evidence received",
        {
            "quality_state": "received",
            "masking_status": "not_masked",
            "retention_status": "active",
            "storage_status": "referenced",
        },
    )

    update_response = client.patch(
        f"/api/v1/evidence-records/{created['id']}",
        json={"quality_state": "needs_review", "user_note": "Updated safe note."},
    )
    assert update_response.status_code == 200
    assert_evidence_event(
        event_for(db_session, "evidence_record_updated", created["id"]),
        "evidence_record_updated",
        "Evidence updated",
        {
            "quality_state": "needs_review",
            "masking_status": "not_masked",
            "retention_status": "active",
            "storage_status": "referenced",
        },
    )

    masked = create_evidence(client, display_label="Mask event evidence")
    mask_response = client.post(f"/api/v1/evidence-records/{masked['id']}/mask")
    assert mask_response.status_code == 200
    assert_evidence_event(
        event_for(db_session, "evidence_record_masked", masked["id"]),
        "evidence_record_masked",
        "Evidence masked",
        {
            "quality_state": "masked",
            "masking_status": "masked",
            "retention_status": "active",
            "storage_status": "referenced",
        },
    )

    rejected = create_evidence(client, display_label="Reject event evidence")
    reject_response = client.post(f"/api/v1/evidence-records/{rejected['id']}/reject")
    assert reject_response.status_code == 200
    assert_evidence_event(
        event_for(db_session, "evidence_record_rejected", rejected["id"]),
        "evidence_record_rejected",
        "Evidence rejected",
        {
            "quality_state": "rejected",
            "masking_status": "not_masked",
            "retention_status": "active",
            "storage_status": "referenced",
        },
    )

    archived = create_evidence(client, display_label="Archive event evidence")
    archive_response = client.post(f"/api/v1/evidence-records/{archived['id']}/archive")
    assert archive_response.status_code == 200
    assert_evidence_event(
        event_for(db_session, "evidence_record_archived", archived["id"]),
        "evidence_record_archived",
        "Evidence archived",
        {
            "quality_state": "archived",
            "masking_status": "not_masked",
            "retention_status": "archived",
            "storage_status": "archived",
        },
    )


def test_cross_tenant_evidence_access_does_not_create_governance_events(client, db_session):
    created = create_evidence(client)
    before_count = db_session.query(AuditEvent).count()

    authenticate_as_tenant("tenant_governance_2", user_id="user_governance_2")
    for method, path, payload in [
        (client.patch, f"/api/v1/evidence-records/{created['id']}", {"user_note": "blocked"}),
        (client.post, f"/api/v1/evidence-records/{created['id']}/archive", None),
        (client.post, f"/api/v1/evidence-records/{created['id']}/mask", None),
        (client.post, f"/api/v1/evidence-records/{created['id']}/reject", None),
    ]:
        response = method(path, json=payload) if payload is not None else method(path)
        assert response.status_code == 404
        assert created["id"] not in response.text

    assert db_session.query(AuditEvent).count() == before_count


def test_normalized_result_recorded_event_uses_safe_details(client, db_session, monkeypatch):
    import src.core.tasks

    monkeypatch.setattr(src.core.tasks, "upload_raw_to_minio", lambda tenant_id, run_id, payload: "local://masked-by-test")
    monkeypatch.setattr(src.core.tasks, "publish_progress", lambda *args, **kwargs: None)

    runspec = RunSpec(
        id="runspec_governance_manual",
        tenant_id="tenant_governance_1",
        status="locked",
        components={"benchmark": "manual"},
        snapshots={"benchmark": {"execution_mode": "manual_external"}},
    )
    run = ToolRun(
        id="run_governance_manual",
        tenant_id="tenant_governance_1",
        runspec_id=runspec.id,
        status="PENDING_EVIDENCE",
    )
    db_session.add_all([runspec, run])
    db_session.commit()

    response = client.post(
        f"/api/v1/runs/{run.id}/evidence",
        json={
            "metrics_summary": {"accuracy": 0.87},
            "evidence_metadata": {
                "notes": "User supplied note.",
                "file_references": ["local://should-not-appear"],
            },
        },
    )
    assert response.status_code == 200, response.text

    event = event_for(db_session, "normalized_result_recorded")
    assert event is not None
    assert event.resource_type == "normalized_result"
    expected_fields = {
        "event_summary",
        "result_key",
        "value_type",
        "direction",
        "comparability_group",
        "user_attested",
        "normalization_warning",
        "has_source_evidence",
        "has_limitations_note",
    }
    assert_safe_details(event.details, expected_fields)
    assert event.details == {
        "event_summary": "Normalized result recorded",
        "result_key": None,
        "value_type": None,
        "direction": None,
        "comparability_group": None,
        "user_attested": False,
        "normalization_warning": None,
        "has_source_evidence": False,
        "has_limitations_note": False,
    }

    rendered = json.dumps(event.details)
    assert "accuracy" not in rendered
    assert "0.87" not in rendered
    assert "local://" not in rendered


def test_cross_tenant_run_evidence_does_not_create_normalized_result_event(client, db_session, monkeypatch):
    import src.core.tasks

    monkeypatch.setattr(src.core.tasks, "upload_raw_to_minio", lambda tenant_id, run_id, payload: "local://blocked")
    monkeypatch.setattr(src.core.tasks, "publish_progress", lambda *args, **kwargs: None)

    runspec = RunSpec(
        id="runspec_governance_hidden",
        tenant_id="tenant_governance_2",
        status="locked",
        components={"benchmark": "manual"},
        snapshots={"benchmark": {"execution_mode": "manual_external"}},
    )
    run = ToolRun(
        id="hidden_governance_run",
        tenant_id="tenant_governance_2",
        runspec_id=runspec.id,
        status="PENDING_EVIDENCE",
    )
    db_session.add_all([runspec, run])
    db_session.commit()

    before_count = db_session.query(AuditEvent).filter(AuditEvent.action == "normalized_result_recorded").count()
    response = client.post(f"/api/v1/runs/{run.id}/evidence", json={"metrics_summary": {"accuracy": 0.91}})

    assert response.status_code == 404
    assert run.id not in response.text
    assert db_session.query(AuditEvent).filter(AuditEvent.action == "normalized_result_recorded").count() == before_count