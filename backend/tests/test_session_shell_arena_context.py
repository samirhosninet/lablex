import os
import tempfile
from pathlib import Path
import uuid
from datetime import datetime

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


TEST_DB_FILE = os.path.join(tempfile.gettempdir(), f"lablex_session_shell_arena_{uuid.uuid4().hex}.db")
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
        Tenant(id="tenant_shell_1", name="Session Shell Tenant One"),
        Tenant(id="tenant_shell_2", name="Session Shell Tenant Two"),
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
    app.dependency_overrides[get_current_user_membership] = lambda: ("user_shell_1", "tenant_shell_1", "admin")
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def authenticate_as_tenant(tenant_id, user_id="user_shell", role="admin"):
    app.dependency_overrides[get_current_user_membership] = lambda: (user_id, tenant_id, role)


def create_arena(db_session, tenant_id="tenant_shell_1", status="ready", archived=False, complete=True):
    arena = ArenaRecord(
        id=str(uuid.uuid4()),
        tenant_id=tenant_id,
        name="Ready Metadata Arena",
        arena_type="benchmark",
        source_name="User declared source",
        source_reference="https://example.test/arena",
        description="Metadata context for a LabLex session shell.",
        compatibility_notes={"participant_profile": "generic"},
        governance_metadata={"review_level": "standard"},
        visibility="team",
        status=status,
        archived_at=datetime.utcnow() if archived else None,
    )
    if complete:
        arena.evidence_requirements = [
            EvidenceRequirement(
                id=str(uuid.uuid4()),
                tenant_id=tenant_id,
                evidence_label="Result reference",
                evidence_type="external_link_reference",
                description="Externally produced result reference for later review.",
                required=True,
                accepted_formats=["json", "csv"],
                source_reference_required=True,
                manual_evidence_mode=True,
                example_source_note="Add a link or durable reference when evidence is available.",
                governance_note="Review before comparison reporting.",
                sensitivity_label="internal",
                display_order=1,
            )
        ]
        arena.expected_result_fields = [
            ExpectedResultField(
                id=str(uuid.uuid4()),
                tenant_id=tenant_id,
                field_label="Accuracy",
                value_type="numeric",
                required=True,
                description="Numeric metric copied from external evidence.",
                metric_direction="higher_is_better",
                units="percent",
                comparability_group="quality",
                source_evidence_label="Result reference",
                display_priority=1,
                limitations_note="Display only; no automatic outcome decision.",
            )
        ]
    db_session.add(arena)
    db_session.commit()
    return arena


def compose_payload(arena_id):
    return {
        "components": {"model": "declared_model"},
        "arena_record_id": arena_id,
    }


def counts(db_session):
    return {
        "runspecs": db_session.query(RunSpec).count(),
        "tool_runs": db_session.query(ToolRun).count(),
        "raw_results": db_session.query(RawResult).count(),
        "normalized_results": db_session.query(NormalizedResult).count(),
        "comparisons": db_session.query(Comparison).count(),
        "audit_events": db_session.query(AuditEvent).count(),
        "evidence_requirements": db_session.query(EvidenceRequirement).count(),
        "expected_result_fields": db_session.query(ExpectedResultField).count(),
    }


def forbidden_field_names():
    parts = [
        ("con", "nector", "id"),
        ("ad", "apter", "id"),
        ("run", "ner", "id"),
        ("end", "point", "url"),
        ("web", "hook", "url"),
        ("api", "token"),
        ("cred", "ential"),
        ("source", "manifest", "id"),
        ("official", "score"),
        ("official", "ranking"),
        ("scoring", "engine"),
        ("winner",),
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


def assert_safe_session_shell_events(events):
    expected = {
        "session_shell_created": "Session Shell created",
        "arena_context_attached": "Arena context attached to Session Shell",
    }
    assert {event.action for event in events} == set(expected.keys())
    for event in events:
        assert event.resource_type == "plan"
        assert event.details["event_summary"] == expected[event.action]
        rendered = f"{event.action} {event.resource_type} {event.details}".casefold()
        for phrase in forbidden_governance_phrases():
            assert phrase not in rendered
        assert "tenant_shell_" not in rendered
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


def test_create_session_shell_with_ready_arena_context(client, db_session):
    arena = create_arena(db_session)

    response = client.post("/api/v1/runspecs/compose", json=compose_payload(arena.id))

    assert response.status_code == 201, response.text
    body = response.json()
    assert body["status"] == "draft"
    assert body["components"] == {"model": "declared_model"}
    assert body["arena_context"]["id"] == arena.id
    assert body["arena_context"]["name"] == "Ready Metadata Arena"
    assert len(body["arena_context"]["evidence_requirements_summary"]) == 1
    assert len(body["arena_context"]["expected_result_fields_summary"]) == 1
    assert_no_forbidden_keys(body)

    stored = db_session.query(RunSpec).filter(RunSpec.id == body["id"]).one()
    assert stored.snapshots["arena_context"]["id"] == arena.id
    assert stored.snapshots["arena_context"]["source_reference"] == "https://example.test/arena"


def test_incomplete_arena_blocks_session_shell_creation(client, db_session):
    arena = create_arena(db_session, status="incomplete", complete=False)
    before = counts(db_session)

    response = client.post("/api/v1/runspecs/compose", json=compose_payload(arena.id))

    assert response.status_code == 422
    body = response.json()
    assert body["error"]["code"] == "ARENA_CONTEXT_NOT_READY"
    readiness = body["error"]["details"]["readiness"]
    assert readiness["can_create_session_shell"] is False
    assert readiness["blockers"]
    assert counts(db_session) == before
    assert_no_forbidden_keys(body)


def test_archived_arena_blocks_session_shell_creation(client, db_session):
    arena = create_arena(db_session, status="archived", archived=True)
    before = counts(db_session)

    response = client.post("/api/v1/runspecs/compose", json=compose_payload(arena.id))

    assert response.status_code == 422
    body = response.json()
    readiness = body["error"]["details"]["readiness"]
    assert readiness["status"] == "archived"
    assert readiness["can_create_session_shell"] is False
    assert counts(db_session) == before


def test_cross_tenant_arena_attach_is_denied_without_leak(client, db_session):
    arena = create_arena(db_session, tenant_id="tenant_shell_1")
    before = counts(db_session)

    authenticate_as_tenant("tenant_shell_2", user_id="user_shell_2")
    response = client.post("/api/v1/runspecs/compose", json=compose_payload(arena.id))

    assert response.status_code == 404
    assert arena.id not in response.text
    assert arena.name not in response.text
    assert "tenant_shell_1" not in response.text
    assert "tenant_shell_2" not in response.text
    assert counts(db_session) == before


def test_arena_context_shell_has_no_result_or_evidence_side_effects(client, db_session):
    arena = create_arena(db_session)
    before = counts(db_session)

    response = client.post("/api/v1/runspecs/compose", json=compose_payload(arena.id))

    assert response.status_code == 201, response.text
    after = counts(db_session)
    assert after["runspecs"] == before["runspecs"] + 1
    assert after["tool_runs"] == before["tool_runs"]
    assert after["raw_results"] == before["raw_results"]
    assert after["normalized_results"] == before["normalized_results"]
    assert after["comparisons"] == before["comparisons"]
    assert after["audit_events"] == before["audit_events"] + 2
    assert after["evidence_requirements"] == before["evidence_requirements"]
    assert after["expected_result_fields"] == before["expected_result_fields"]

def test_arena_context_snapshot_contains_display_evidence_and_metric_fields(client, db_session):
    arena = create_arena(db_session)

    response = client.post("/api/v1/runspecs/compose", json=compose_payload(arena.id))

    assert response.status_code == 201, response.text
    context = response.json()["arena_context"]
    evidence = context["evidence_requirements_summary"][0]
    metric = context["expected_result_fields_summary"][0]

    assert evidence["evidence_label"] == "Result reference"
    assert evidence["description"] == "Externally produced result reference for later review."
    assert evidence["accepted_formats"] == ["json", "csv"]
    assert evidence["manual_evidence_mode"] is True
    assert evidence["governance_note"] == "Review before comparison reporting."
    assert evidence["sensitivity_label"] == "internal"

    assert metric["field_label"] == "Accuracy"
    assert metric["description"] == "Numeric metric copied from external evidence."
    assert metric["metric_direction"] == "higher_is_better"
    assert metric["units"] == "percent"
    assert metric["comparability_group"] == "quality"
    assert metric["limitations_note"] == "Display only; no automatic outcome decision."
    assert_no_forbidden_keys(context)


def test_session_detail_source_displays_arena_context_without_forbidden_copy():
    source_path = Path(__file__).resolve().parents[2] / "frontend" / "src" / "pages" / "runs" / "[id].tsx"
    source = source_path.read_text(encoding="utf-8")

    required_copy = [
        "Session Evidence Requirements",
        "Evidence is expected from external/manual sources and will be added later.",
        "External execution remains outside LabLex.",
        "Expected Metrics / Result Fields",
        "Expected metrics tell LabLex what result values to track.",
        "Metric direction helps LabLex display deltas. It does not declare an outcome authority.",
        "No Arena context attached to this session.",
    ]
    for copy_item in required_copy:
        assert copy_item in source

    forbidden_terms = [
        " ".join(("Run", "Benchmark")),
        " ".join(("Submit", "to", "Platform")),
        " ".join(("Start", "External", "Evaluation")),
        " ".join(("Launch", "Runner")),
        " ".join(("Validate", "Platform")),
        " ".join(("Official", "Score")),
        " ".join(("LLM", "Judge")),
        " ".join(("Scoring", "Engine")),
        "_".join(("source", "manifest", "id")),
    ]
    platform_terms = [
        "".join(("Kag", "gle")),
        "".join(("Prompt", "foo")),
        "".join(("Lang", "Smith")),
        "".join(("Deep", "Eval")),
        " ".join(("OpenAI", "Evals")),
    ]
    display_source = source[source.index("Arena Evidence And Metrics"):]

    for term in forbidden_terms + platform_terms:
        assert term not in display_source

def test_session_shell_with_arena_context_governance_events_are_safe(client, db_session):
    arena = create_arena(db_session)

    response = client.post("/api/v1/runspecs/compose", json=compose_payload(arena.id))

    assert response.status_code == 201, response.text
    runspec_id = response.json()["id"]
    events = db_session.query(AuditEvent).filter(
        AuditEvent.resource_id == runspec_id,
    ).order_by(AuditEvent.timestamp.asc()).all()
    assert_safe_session_shell_events(events)
