import pytest
import sys
import time
import uuid
import json
import hmac
import hashlib
import os
import tempfile

# Required test-only env vars (JWT_SECRET, ENCRYPTION_KEY, MINIO_ACCESS_KEY,
# MINIO_SECRET_KEY) are now centralized in backend/tests/conftest.py so every
# test file — regardless of import order — sees them before any `src.*`
# import triggers `settings = Settings()`. Do not reintroduce per-file
# `os.environ.setdefault(...)` blocks here; keep this module free of
# duplicated test-env bootstrap so a single change in conftest propagates
# everywhere.
from datetime import datetime, timedelta
from fastapi import Request
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Import all models to ensure they register on Base
from src.core.database import Base
from src.models.user import User
from src.models.tenant import Tenant, Membership
from src.models.evaluation import ToolRun, RunSpec, RawResult, RunEvent, TenantRetentionConfig, SecretRef

from src.core.circuit_breaker import CircuitBreaker
from src.adapters.cli_adapter import CliAdapter
from src.adapters.http_adapter import HttpAdapter
from src.core.retention import enforce_retention_policies
from src.core.report import generate_run_pdf
from src.main import app

# Setup local file SQLite for testing to preserve connection tables
TEST_DATABASE_URL = os.environ.get("DATABASE_URL")
if TEST_DATABASE_URL:
    TEST_DB_FILE = None
    engine = create_engine(TEST_DATABASE_URL)
else:
    TEST_DB_FILE = os.path.join(tempfile.gettempdir(), f"lablex_test_mvp3_{uuid.uuid4().hex}.db")
    TEST_DATABASE_URL = f"sqlite:///{TEST_DB_FILE}"
    engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine, expire_on_commit=False)


@pytest.fixture(scope="function")
def db_session():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    
    # Seed default tenant
    tenant = Tenant(id="tenant_test_mvp3", name="Test Tenant MVP3")
    db.add(tenant)
    db.commit()
    
    yield db
    db.close()
    Base.metadata.drop_all(bind=engine)

def test_cli_adapter_success():
    # Create a small script that writes JSON output
    with tempfile.NamedTemporaryFile(suffix=".py", delete=False, mode="w") as f:
        f.write("import json; print(json.dumps({'status': 'completed', 'score': 0.9}))")
        script_path = f.name
        
    try:
        adapter = CliAdapter()
        # Use command as a list to avoid backslash escaping issues on Windows
        runspec = {
            "snapshots": {
                "adapter": {
                    "command": [sys.executable, script_path],
                    "timeout": 5
                }
            }
        }
        res = adapter.execute(runspec, {})
        assert res.get("status") == "completed"
        assert res.get("score") == 0.9
    finally:
        os.remove(script_path)

def test_cli_adapter_timeout():
    # Create a script that sleeps
    with tempfile.NamedTemporaryFile(suffix=".py", delete=False, mode="w") as f:
        f.write("import time; time.sleep(10)")
        script_path = f.name
        
    try:
        adapter = CliAdapter()
        # Use command as a list to avoid backslash escaping issues on Windows
        runspec = {
            "snapshots": {
                "adapter": {
                    "command": [sys.executable, script_path],
                    "timeout": 0.2
                }
            }
        }
        with pytest.raises(TimeoutError):
            adapter.execute(runspec, {})
    finally:
        os.remove(script_path)

def test_http_adapter_retries(monkeypatch):
    calls = []
    def mock_request(self, method, url, **kwargs):
        calls.append((method, url))
        import httpx
        if len(calls) < 3:
            return httpx.Response(503, request=httpx.Request(method, url))
        return httpx.Response(200, json={"status": "success"}, request=httpx.Request(method, url))
        
    import httpx
    monkeypatch.setattr(httpx.Client, "request", mock_request)
    
    adapter = HttpAdapter()
    runspec = {
        "snapshots": {
            "adapter": {
                "endpoint": "http://example.com/api",
                "max_retries": 3,
                "initial_delay": 0.01,
                "backoff_factor": 2.0
            }
        }
    }
    res = adapter.execute(runspec, {})
    assert res == {"status": "success"}
    assert len(calls) == 3

def test_circuit_breaker_transitions():
    tool_id = "test_tool_cb"
    CircuitBreaker._local_state.clear()
    CircuitBreaker._local_failures.clear()
    CircuitBreaker._local_last_change.clear()
    
    # 1. Closed state initially
    assert CircuitBreaker.get_state(tool_id) == "closed"
    
    # 2. Record 4 failures -> still closed
    for _ in range(4):
        CircuitBreaker.record_failure(tool_id)
    assert CircuitBreaker.get_state(tool_id) == "closed"
    
    # 3. 5th failure -> open
    CircuitBreaker.record_failure(tool_id)
    assert CircuitBreaker.get_state(tool_id) == "open"
    
    # 4. check_circuit raises Exception
    from src.core.errors import LabLexException
    with pytest.raises(LabLexException) as exc:
        CircuitBreaker.check_circuit(tool_id)
    assert exc.value.code == "TOOL_CIRCUIT_OPEN"
    
    # 5. Cooldown elapsed -> half-open
    CircuitBreaker._local_last_change[tool_id] = time.time() - 65.0
    assert CircuitBreaker.get_state(tool_id) == "half-open"
    
    # 6. Success in half-open -> closed
    CircuitBreaker.record_success(tool_id)
    assert CircuitBreaker.get_state(tool_id) == "closed"

def test_retention_policy_enforcement(db_session):
    # Setup Tenant config (30 days retention)
    config = TenantRetentionConfig(
        tenant_id="tenant_test_mvp3",
        raw_results_retention_days=10,
        reports_retention_days=100
    )
    db_session.add(config)
    
    # Setup dummy RunSpec and ToolRun
    runspec = RunSpec(id="rs_ret", tenant_id="tenant_test_mvp3", status="locked", components={})
    db_session.add(runspec)
    
    run = ToolRun(id="run_ret", tenant_id="tenant_test_mvp3", runspec_id="rs_ret", status="completed")
    db_session.add(run)
    
    # Create two raw results: one active (new), one active (old)
    new_raw = RawResult(
        id="raw_new",
        tenant_id="tenant_test_mvp3",
        run_id="run_ret",
        storage_path="local://backend/raw_storage/temp_storage/new.json",
        storage_status="active",
        source_type="adapter",
        created_at=datetime.utcnow()
    )
    
    old_raw = RawResult(
        id="raw_old",
        tenant_id="tenant_test_mvp3",
        run_id="run_ret",
        storage_path="local://backend/raw_storage/temp_storage/old.json",
        storage_status="active",
        source_type="adapter",
        created_at=datetime.utcnow() - timedelta(days=15)
    )
    
    db_session.add(new_raw)
    db_session.add(old_raw)
    db_session.commit()
    
    # Enforce policy
    enforce_retention_policies(db_session)
    
    # Check states
    db_session.refresh(new_raw)
    db_session.refresh(old_raw)
    
    assert new_raw.storage_status == "active"
    assert old_raw.storage_status == "expired"

def test_webhook_unauthorized_and_authorized(db_session, monkeypatch):
    # Create tool run
    runspec = RunSpec(id="rs_webhook", tenant_id="tenant_test_mvp3", status="locked", components={})
    db_session.add(runspec)
    
    token = "some_secure_opaque_token_string_12345"
    run = ToolRun(
        id="run_webhook_id",
        tenant_id="tenant_test_mvp3",
        runspec_id="rs_webhook",
        status="running",
        webhook_token=token
    )
    db_session.add(run)
    
    secret_ref = SecretRef(
        tenant_id="tenant_test_mvp3",
        name="webhook_secret",
        encrypted_value="test-only-redacted-jwt-secret-placeholder-not-for-production", # Stored direct/fallback
        key_version="1"
    )
    db_session.add(secret_ref)
    db_session.commit()
    
    # Mock database session injection in endpoint
    from src.core.database import get_db
    app.dependency_overrides[get_db] = lambda: db_session
    
    # Mock current user membership
    from src.middleware.scoping import get_current_user_membership
    app.dependency_overrides[get_current_user_membership] = lambda: ("user_test", "tenant_test_mvp3", "admin")

    client = TestClient(app)
    
    payload = {"event": "run.completed", "results": {"score": 0.95}}
    payload_str = json.dumps(payload)
    
    # 1. Post without signature header (should return 401)
    res1 = client.post(
        f"/api/v1/webhooks/{token}",
        json=payload,
        headers={
            "X-LabLex-Idempotency-Key": "ikey_1",
            "X-LabLex-Timestamp": str(time.time())
        }
    )
    assert res1.status_code == 401
    
    # 2. Post without Idempotency Key header (should return 400)
    res2 = client.post(
        f"/api/v1/webhooks/{token}",
        json=payload,
        headers={
            "X-LabLex-Timestamp": str(time.time())
        }
    )
    assert res2.status_code == 400
    
    # 3. Post with invalid signature (should return 401)
    res3 = client.post(
        f"/api/v1/webhooks/{token}",
        json=payload,
        headers={
            "X-LabLex-Signature": "invalidsig",
            "X-LabLex-Idempotency-Key": "ikey_2",
            "X-LabLex-Timestamp": str(time.time())
        }
    )
    assert res3.status_code == 401
    
    # 4. Post with expired timestamp (older than 5 minutes, should return 401)
    res4 = client.post(
        f"/api/v1/webhooks/{token}",
        json=payload,
        headers={
            "X-LabLex-Signature": "sig",
            "X-LabLex-Idempotency-Key": "ikey_3",
            "X-LabLex-Timestamp": str(time.time() - 305.0)
        }
    )
    assert res4.status_code == 401
    
    # 5. Post with valid signature, timestamp, and idempotency key
    secret = "test-only-redacted-jwt-secret-placeholder-not-for-production"
    timestamp_str = str(time.time())
    sig_data = f"{timestamp_str}.".encode("utf-8") + payload_str.encode("utf-8")
    computed_sig = hmac.new(
        secret.encode("utf-8"),
        sig_data,
        hashlib.sha256
    ).hexdigest()
    
    # Mock Celery delay to avoid actual broker connection in unit tests
    delayed_calls = []
    class MockTask:
        def delay(self, *args, **kwargs):
            delayed_calls.append(args)
    from src.core import tasks
    monkeypatch.setattr(tasks.process_webhook_result_task, "delay", MockTask().delay)
    
    res5 = client.post(
        f"/api/v1/webhooks/{token}",
        content=payload_str,
        headers={
            "X-LabLex-Signature": computed_sig,
            "X-LabLex-Timestamp": timestamp_str,
            "X-LabLex-Idempotency-Key": "ikey_success",
            "Content-Type": "application/json"
        }
    )
    assert res5.status_code == 202
    assert len(delayed_calls) == 1
    assert delayed_calls[0][0] == "run_webhook_id"
    
    # Clean overrides
    app.dependency_overrides.clear()


def test_locked_runspec_update_409(db_session):
    # Setup dependency overrides
    from src.core.database import get_db
    from src.middleware.scoping import get_current_user_membership
    app.dependency_overrides[get_db] = lambda: db_session
    app.dependency_overrides[get_current_user_membership] = lambda: ("user_test", "tenant_test_mvp3", "admin")
    
    client = TestClient(app)
    
    # 1. Create a RunSpec
    runspec = RunSpec(id="rs_update_test", tenant_id="tenant_test_mvp3", status="locked", components={"model": "gpt-4"})
    db_session.add(runspec)
    db_session.commit()
    
    # 2. Attempt to update components -> should return 409
    payload = {"components": {"model": "gpt-4o"}}
    res = client.put(f"/api/v1/runspecs/rs_update_test", json=payload)
    assert res.status_code == 409
    assert "Locked evaluation plans cannot be updated" in res.json()["error"]["message"]
    
    # 3. Unlock or create draft RunSpec and verify it succeeds
    runspec_draft = RunSpec(id="rs_draft", tenant_id="tenant_test_mvp3", status="draft", components={"model": "gpt-3.5"})
    db_session.add(runspec_draft)
    db_session.commit()
    
    res2 = client.put(f"/api/v1/runspecs/rs_draft", json=payload)
    assert res2.status_code == 200
    assert res2.json()["components"] == {"model": "gpt-4o"}
    
    app.dependency_overrides.clear()


def test_webhook_idempotency_replay(db_session, monkeypatch):
    from src.core.database import get_db
    from src.middleware.scoping import get_current_user_membership
    app.dependency_overrides[get_db] = lambda: db_session
    app.dependency_overrides[get_current_user_membership] = lambda: ("user_test", "tenant_test_mvp3", "admin")
    
    client = TestClient(app)
    
    runspec = RunSpec(id="rs_idem", tenant_id="tenant_test_mvp3", status="locked", components={})
    db_session.add(runspec)
    token = "another_secure_opaque_token_string_54321"
    run = ToolRun(
        id="run_idem_id",
        tenant_id="tenant_test_mvp3",
        runspec_id="rs_idem",
        status="running",
        webhook_token=token
    )
    db_session.add(run)
    
    secret_ref = SecretRef(
        tenant_id="tenant_test_mvp3",
        name="webhook_secret",
        encrypted_value="test-only-redacted-jwt-secret-placeholder-not-for-production",
        key_version="1"
    )
    db_session.add(secret_ref)
    db_session.commit()

    # Mock Celery delay
    monkeypatch.setattr("src.core.tasks.process_webhook_result_task.delay", lambda *a, **k: None)

    payload = {"event": "run.completed", "results": {"score": 0.99}}
    payload_str = json.dumps(payload)
    secret = "test-only-redacted-jwt-secret-placeholder-not-for-production"
    timestamp_str = str(time.time())
    sig_data = f"{timestamp_str}.".encode("utf-8") + payload_str.encode("utf-8")
    computed_sig = hmac.new(secret.encode("utf-8"), sig_data, hashlib.sha256).hexdigest()
    
    headers = {
        "X-LabLex-Signature": computed_sig,
        "X-LabLex-Timestamp": timestamp_str,
        "X-LabLex-Idempotency-Key": "webhook_idem_key_123",
        "Content-Type": "application/json"
    }
    
    # First request -> 202 Accepted
    res1 = client.post(f"/api/v1/webhooks/{token}", content=payload_str, headers=headers)
    assert res1.status_code == 202
    assert res1.json()["status"] == "accepted"
    
    # Second request with same idempotency key -> 202 HIT (replayed response)
    res2 = client.post(f"/api/v1/webhooks/{token}", content=payload_str, headers=headers)
    assert res2.status_code == 202
    assert res2.headers.get("X-Cache-Idempotency") == "HIT"
    assert res2.json()["status"] == "accepted"
    
    app.dependency_overrides.clear()


def test_quota_limits_concurrent_and_monthly(db_session):
    from src.core.database import get_db
    from src.middleware.scoping import get_current_user_membership
    from src.models.evaluation import Manifest, TenantQuota
    app.dependency_overrides[get_db] = lambda: db_session
    app.dependency_overrides[get_current_user_membership] = lambda: ("user_test", "tenant_test_mvp3", "admin")

    client = TestClient(app)

    quota = TenantQuota(
        tenant_id="tenant_test_mvp3",
        max_concurrent_runs=1,
        max_monthly_runs=5
    )
    manual_bench = Manifest(
        id="manual_bench_quota_id",
        tenant_id="tenant_test_mvp3",
        kind="benchmark",
        manifest_id="manual_bench_quota",
        name="Manual Benchmark Quota",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={"execution_mode": "manual_external"},
    )
    runspec = RunSpec(
        id="rs_quota",
        tenant_id="tenant_test_mvp3",
        status="locked",
        components={"benchmark": "manual_bench_quota"},
    )
    active_run = ToolRun(id="run_quota_active", tenant_id="tenant_test_mvp3", runspec_id="rs_quota", status="queued")
    db_session.add_all([quota, manual_bench, runspec, active_run])
    db_session.commit()

    res1 = client.post("/api/v1/runs", json={"runspec_id": "rs_quota"})
    assert res1.status_code == 429
    assert "Maximum concurrent runs limit" in res1.json()["error"]["message"]

    quota.max_concurrent_runs = 5
    quota.max_monthly_runs = 1
    db_session.commit()

    res2 = client.post("/api/v1/runs", json={"runspec_id": "rs_quota"}, headers={"Idempotency-Key": "monthly_key"})
    assert res2.status_code == 429
    assert "Monthly run quota" in res2.json()["error"]["message"]

    app.dependency_overrides.clear()

def test_duplicate_runspec_active_409(db_session):
    from src.core.database import get_db
    from src.middleware.scoping import get_current_user_membership
    from src.models.evaluation import Manifest, TenantQuota
    app.dependency_overrides[get_db] = lambda: db_session
    app.dependency_overrides[get_current_user_membership] = lambda: ("user_test", "tenant_test_mvp3", "admin")

    client = TestClient(app)

    quota = TenantQuota(tenant_id="tenant_test_mvp3", max_concurrent_runs=10, max_monthly_runs=10)
    manual_bench = Manifest(
        id="manual_bench_dup_id",
        tenant_id="tenant_test_mvp3",
        kind="benchmark",
        manifest_id="manual_bench_dup",
        name="Manual Benchmark Duplicate",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={"execution_mode": "manual_external"},
    )

    components = {"benchmark": "manual_bench_dup", "model": "model_dup"}
    rs1 = RunSpec(id="rs1_dup", tenant_id="tenant_test_mvp3", status="locked", components=components)
    rs2 = RunSpec(id="rs2_dup", tenant_id="tenant_test_mvp3", status="locked", components=components)
    active_run = ToolRun(id="run_dup_active", tenant_id="tenant_test_mvp3", runspec_id="rs1_dup", status="queued")
    db_session.add_all([quota, manual_bench, rs1, rs2, active_run])
    db_session.commit()

    res = client.post("/api/v1/runs", json={"runspec_id": "rs2_dup"}, headers={"Idempotency-Key": "dup_key_diff"})
    assert res.status_code == 409
    assert "identical component configuration is already active" in res.json()["error"]["message"]

    app.dependency_overrides.clear()

def test_comparison_api_and_exports(db_session):
    from src.core.database import get_db
    from src.middleware.scoping import get_current_user_membership
    from src.models.evaluation import NormalizedResult
    app.dependency_overrides[get_db] = lambda: db_session
    app.dependency_overrides[get_current_user_membership] = lambda: ("user_test", "tenant_test_mvp3", "admin")
    
    client = TestClient(app)
    
    # Create completed runs and normalized results
    rs_a = RunSpec(id="rs_a", tenant_id="tenant_test_mvp3", status="locked", components={})
    rs_b = RunSpec(id="rs_b", tenant_id="tenant_test_mvp3", status="locked", components={})
    db_session.add(rs_a)
    db_session.add(rs_b)
    
    run_a = ToolRun(id="run_a", tenant_id="tenant_test_mvp3", runspec_id="rs_a", status="completed")
    run_b = ToolRun(id="run_b", tenant_id="tenant_test_mvp3", runspec_id="rs_b", status="completed")
    db_session.add(run_a)
    db_session.add(run_b)
    
    raw_a = RawResult(id="raw_a", tenant_id="tenant_test_mvp3", run_id="run_a", storage_path="local://raw_a.json", storage_status="active", source_type="adapter")
    raw_b = RawResult(id="raw_b", tenant_id="tenant_test_mvp3", run_id="run_b", storage_path="local://raw_b.json", storage_status="active", source_type="adapter")
    db_session.add(raw_a)
    db_session.add(raw_b)
    
    norm_a = NormalizedResult(
        tenant_id="tenant_test_mvp3", run_id="run_a", raw_result_id="raw_a",
        normalization_status="completed", metrics_summary={"accuracy": 0.85, "latency_ms": 120}
    )
    norm_b = NormalizedResult(
        tenant_id="tenant_test_mvp3", run_id="run_b", raw_result_id="raw_b",
        normalization_status="completed", metrics_summary={"accuracy": 0.90, "latency_ms": 110}
    )
    db_session.add(norm_a)
    db_session.add(norm_b)
    db_session.commit()
    
    # 1. Create Comparison
    payload = {"run_id_a": "run_a", "run_id_b": "run_b", "name": "Test Compare"}
    res_create = client.post("/api/v1/comparisons", json=payload)
    assert res_create.status_code == 201
    comp_id = res_create.json()["id"]
    
    # 2. Get Comparison Details
    res_details = client.get(f"/api/v1/comparisons/{comp_id}")
    assert res_details.status_code == 200
    comp_data = res_details.json()["comparison_data"]
    assert comp_data["summary"]["accuracy"]["delta"] == pytest.approx(0.05)
    # Check that winner is inconclusive or calculated correctly without AI narration
    assert comp_data["overall_winner"] == "inconclusive"
    
    # 3. Export HTML and CSV for comparison
    res_html = client.get(f"/api/v1/comparisons/{comp_id}/report")
    assert res_html.status_code == 200
    assert "text/html" in res_html.headers["content-type"]
    assert "Comparison Report" in res_html.text
    
    res_csv = client.get(f"/api/v1/comparisons/{comp_id}/export/csv")
    assert res_csv.status_code == 200
    assert "text/csv" in res_csv.headers["content-type"]
    assert "Comparison Summary" in res_csv.text
    assert "accuracy,0.85,0.9" in res_csv.text

    
    # 4. Export HTML, CSV, PDF for single run
    res_run_html = client.get(f"/api/v1/runs/run_a/report")
    assert res_run_html.status_code == 200
    assert "text/html" in res_run_html.headers["content-type"]
    assert "Session Evaluation Report" in res_run_html.text
    
    res_run_csv = client.get(f"/api/v1/runs/run_a/export/csv")
    assert res_run_csv.status_code == 200
    assert "text/csv" in res_run_csv.headers["content-type"]
    
    res_run_pdf = client.get(f"/api/v1/runs/run_a/export/pdf")
    assert res_run_pdf.status_code == 200
    assert "application/pdf" in res_run_pdf.headers["content-type"]
    assert res_run_pdf.content.startswith(b"%PDF")
    assert b"Tenant ID" not in res_run_pdf.content
    assert b"tenant_test_mvp3" not in res_run_pdf.content
    
    app.dependency_overrides.clear()


def test_sse_replay_last_event_id(db_session):
    from src.core.database import get_db
    app.dependency_overrides[get_db] = lambda: db_session
    
    run_id = "run_sse_test"
    # Create locked RunSpec and completed ToolRun first so it terminates without Redis connection
    rs = RunSpec(id="rs_sse", tenant_id="tenant_test_mvp3", status="locked", components={})
    run = ToolRun(id=run_id, tenant_id="tenant_test_mvp3", runspec_id="rs_sse", status="completed")
    db_session.add(rs)
    db_session.add(run)
    
    # Create events
    e1 = RunEvent(id="evt_1", run_id=run_id, event_type="message", data={"progress": 10, "message": "First"})
    e2 = RunEvent(id="evt_2", run_id=run_id, event_type="message", data={"progress": 50, "message": "Second"})
    e3 = RunEvent(id="evt_3", run_id=run_id, event_type="message", data={"progress": 100, "message": "Third"})
    db_session.add_all([e1, e2, e3])
    db_session.commit()
    
    # We test the generator directly for replay
    from src.api.runs import sse_event_generator
    class DummyRequest:
        async def is_disconnected(self):
            return True
            
    # Replay all events
    gen1 = sse_event_generator(run_id, DummyRequest(), last_event_id=None, db=db_session)
    events_replayed = []
    
    import asyncio
    async def collect_gen(g):
        async for item in g:
            events_replayed.append(item)
            
    asyncio.run(collect_gen(gen1))
    assert len(events_replayed) == 3
    assert events_replayed[0]["id"] == "evt_1"
    
    # Replay from last event id (evt_2)
    events_replayed.clear()
    gen2 = sse_event_generator(run_id, DummyRequest(), last_event_id="evt_2", db=db_session)
    asyncio.run(collect_gen(gen2))
    assert len(events_replayed) == 1
    assert events_replayed[0]["id"] == "evt_3"
    
    app.dependency_overrides.clear()


def test_normalization_failed_missing_jsonpath(db_session, monkeypatch):
    # Setup mock MinIO upload
    monkeypatch.setattr("src.core.tasks.upload_raw_to_minio", lambda t, r, c: "local://temp.json")
    
    runspec = RunSpec(
        id="rs_norm_fail", tenant_id="tenant_test_mvp3", status="locked",
        components={"tool": "inspect_ai"},
        snapshots={
            "adapter": {"type": "cli"},
            "result_schema": {
                "mapping_rules": {
                    "accuracy": {"jsonpath": "$.results.accuracy", "required": True}
                }
            }
        }
    )
    db_session.add(runspec)
    
    run = ToolRun(id="run_norm_fail", tenant_id="tenant_test_mvp3", runspec_id="rs_norm_fail", status="queued")
    db_session.add(run)
    db_session.commit()
    
    from src.core.config import settings
    monkeypatch.setattr(settings, "ENABLE_LEGACY_INTERNAL_EXECUTION", True)

    # Mock CLI Adapter execution to return output lacking the required path
    class MockCliAdapter:
        def execute(self, runspec_snapshot, target_snapshot):
            return {"results": {"wrong_field": 0.95}} # missing accuracy!

            
    monkeypatch.setattr("src.core.tasks.load_adapter_class", lambda t: MockCliAdapter())
    
    from src.core.database import SessionLocal
    monkeypatch.setattr("src.core.tasks.SessionLocal", lambda: db_session)
    monkeypatch.setattr(db_session, "close", lambda: None)
    
    from src.core.tasks import run_evaluation_task

    # Execute task synchronously
    run_evaluation_task(run.id)
    
    db_session.refresh(run)
    assert run.status == "normalization_failed"
    assert "Normalization failed" in run.error_message


def test_invalid_adapter_allowlist_violation():
    from src.core.tasks import load_adapter_class
    with pytest.raises(ValueError) as exc:
        load_adapter_class("malicious_adapter")
    assert "Unallowed or unknown adapter type" in str(exc.value)


def test_production_docker_rejection(monkeypatch):
    from src.core.config import settings
    from src.adapters.docker_adapter import DockerAdapter
    monkeypatch.setattr(settings, "ENVIRONMENT", "production")
    
    adapter = DockerAdapter()
    runspec = {
        "snapshots": {
            "adapter": {
                "image": "alpine:latest",
                "cpu_limit": "1.0",
                "memory_limit": "512Mi",
                "timeout": 10
            }
        }
    }
    with pytest.raises(RuntimeError) as exc:
        adapter.execute(runspec, {})
    assert "Local Docker execution is rejected in production mode" in str(exc.value)
