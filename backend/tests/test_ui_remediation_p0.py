import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from src.core.database import Base
from src.models.evaluation import Manifest, RunSpec, ToolRun, RawResult, NormalizedResult, NormalizedSample
from src.models.tenant import Tenant, Membership
from src.models.user import User
from src.core.errors import LabLexException
from src.api.runspecs import auto_resolve_components

import os
import uuid
import tempfile

# Use local file-based sqlite to avoid in-memory thread lock/isolation issues in tests
TEST_DB_FILE = os.path.join(tempfile.gettempdir(), f"lablex_test_ui_{uuid.uuid4().hex}.db")
TEST_DATABASE_URL = f"sqlite:///{TEST_DB_FILE}"
engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

@pytest.fixture(scope="function")
def db_session():
    # Clean old test DB if any
    if TEST_DB_FILE and os.path.exists(TEST_DB_FILE):
        try:
            os.remove(TEST_DB_FILE)
        except Exception:
            pass

    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    
    # Seed default tenant
    tenant = Tenant(id="tenant_1", name="Test Tenant")
    db.add(tenant)
    db.commit()
    
    yield db
    db.close()
    Base.metadata.drop_all(bind=engine)
    if TEST_DB_FILE and os.path.exists(TEST_DB_FILE):
        try:
            os.remove(TEST_DB_FILE)
        except Exception:
            pass

def test_auto_resolve_no_external_tool(db_session):
    components = {"other": "value"}
    resolved = auto_resolve_components(components, "tenant_1", db_session)
    assert resolved == components

def test_auto_resolve_nonexistent_external_tool(db_session):
    components = {"external_tool": "nonexistent_tool"}
    resolved = auto_resolve_components(components, "tenant_1", db_session)
    assert resolved == components

def test_auto_resolve_no_compatible_adapters(db_session):
    # Seed external tool with compatible_adapters reference, but adapter doesn't exist
    m_tool = Manifest(
        id="t1",
        tenant_id="tenant_1",
        kind="external_tool",
        manifest_id="tool_1",
        name="Tool 1",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={"compatible_adapters": ["adapter_1"]}
    )
    db_session.add(m_tool)
    db_session.commit()
    
    components = {"external_tool": "tool_1"}
    with pytest.raises(LabLexException) as excinfo:
        auto_resolve_components(components, "tenant_1", db_session)
    
    assert excinfo.value.code == "CONNECTOR_NOT_RESOLVABLE"
    assert excinfo.value.status_code == 422

def test_auto_resolve_deprecated_or_retired_adapters(db_session):
    m_tool = Manifest(
        id="t1",
        tenant_id="tenant_1",
        kind="external_tool",
        manifest_id="tool_1",
        name="Tool 1",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={"compatible_adapters": ["adapter_dep", "adapter_ret"]}
    )
    m_adapter_dep = Manifest(
        id="a1",
        tenant_id="tenant_1",
        kind="adapter",
        manifest_id="adapter_dep",
        name="Adapter Deprecated",
        schema_version="1.0",
        manifest_version="1.0.0",
        deprecated=True,
        content={"lifecycle": "stable"}
    )
    m_adapter_ret = Manifest(
        id="a2",
        tenant_id="tenant_1",
        kind="adapter",
        manifest_id="adapter_ret",
        name="Adapter Retired",
        schema_version="1.0",
        manifest_version="1.0.0",
        deprecated=False,
        content={"status": "retired"}
    )
    db_session.add_all([m_tool, m_adapter_dep, m_adapter_ret])
    db_session.commit()
    
    components = {"external_tool": "tool_1"}
    with pytest.raises(LabLexException) as excinfo:
        auto_resolve_components(components, "tenant_1", db_session)
    
    assert excinfo.value.code == "CONNECTOR_NOT_RESOLVABLE"
    assert excinfo.value.status_code == 422

def test_auto_resolve_ambiguous_adapters(db_session):
    m_tool = Manifest(
        id="t1",
        tenant_id="tenant_1",
        kind="external_tool",
        manifest_id="tool_1",
        name="Tool 1",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={"compatible_adapters": ["adapter_1", "adapter_2"]}
    )
    m_adapter1 = Manifest(
        id="a1",
        tenant_id="tenant_1",
        kind="adapter",
        manifest_id="adapter_1",
        name="Adapter 1",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={"lifecycle": "stable"}
    )
    m_adapter2 = Manifest(
        id="a2",
        tenant_id="tenant_1",
        kind="adapter",
        manifest_id="adapter_2",
        name="Adapter 2",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={"status": "stable"}
    )
    db_session.add_all([m_tool, m_adapter1, m_adapter2])
    db_session.commit()
    
    components = {"external_tool": "tool_1"}
    with pytest.raises(LabLexException) as excinfo:
        auto_resolve_components(components, "tenant_1", db_session)
        
    assert excinfo.value.code == "AMBIGUOUS_CONNECTOR_RESOLUTION"
    assert excinfo.value.status_code == 409

def test_auto_resolve_connector_success(db_session):
    m_tool = Manifest(
        id="t1",
        tenant_id="tenant_1",
        kind="external_tool",
        manifest_id="tool_1",
        name="Tool 1",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={"compatible_adapters": ["adapter_1"]}
    )
    m_adapter = Manifest(
        id="a1",
        tenant_id="tenant_1",
        kind="adapter",
        manifest_id="adapter_1",
        name="Adapter 1",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={"lifecycle": "stable"}
    )
    db_session.add_all([m_tool, m_adapter])
    db_session.commit()
    
    components = {"external_tool": "tool_1"}
    resolved = auto_resolve_components(components, "tenant_1", db_session)
    assert resolved["adapter"] == "adapter_1"

def test_auto_resolve_output_contract_missing_dependency(db_session):
    # If adapter resolves but benchmark is missing, we cannot resolve result_schema
    m_tool = Manifest(
        id="t1",
        tenant_id="tenant_1",
        kind="external_tool",
        manifest_id="tool_1",
        name="Tool 1",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={"compatible_adapters": ["adapter_1"]}
    )
    m_adapter = Manifest(
        id="a1",
        tenant_id="tenant_1",
        kind="adapter",
        manifest_id="adapter_1",
        name="Adapter 1",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={"lifecycle": "stable", "compatible_result_schemas": ["schema_1"]}
    )
    db_session.add_all([m_tool, m_adapter])
    db_session.commit()
    
    components = {"external_tool": "tool_1"}
    resolved = auto_resolve_components(components, "tenant_1", db_session)
    assert resolved["adapter"] == "adapter_1"
    assert "result_schema" not in resolved

def test_auto_resolve_output_contract_no_compatible_schemas(db_session):
    m_tool = Manifest(
        id="t1",
        tenant_id="tenant_1",
        kind="external_tool",
        manifest_id="tool_1",
        name="Tool 1",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={"compatible_adapters": ["adapter_1"]}
    )
    m_adapter = Manifest(
        id="a1",
        tenant_id="tenant_1",
        kind="adapter",
        manifest_id="adapter_1",
        name="Adapter 1",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={"lifecycle": "stable", "compatible_result_schemas": ["schema_1"]}
    )
    m_bench = Manifest(
        id="b1",
        tenant_id="tenant_1",
        kind="benchmark",
        manifest_id="bench_1",
        name="Benchmark 1",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={"required_metrics": ["accuracy"]}
    )
    db_session.add_all([m_tool, m_adapter, m_bench])
    db_session.commit()
    
    components = {"external_tool": "tool_1", "benchmark": "bench_1"}
    with pytest.raises(LabLexException) as excinfo:
        auto_resolve_components(components, "tenant_1", db_session)
        
    assert excinfo.value.code == "OUTPUT_CONTRACT_NOT_RESOLVABLE"
    assert excinfo.value.status_code == 422

def test_auto_resolve_output_contract_unsatisfied_metrics(db_session):
    m_tool = Manifest(
        id="t1",
        tenant_id="tenant_1",
        kind="external_tool",
        manifest_id="tool_1",
        name="Tool 1",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={"compatible_adapters": ["adapter_1"]}
    )
    m_adapter = Manifest(
        id="a1",
        tenant_id="tenant_1",
        kind="adapter",
        manifest_id="adapter_1",
        name="Adapter 1",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={"lifecycle": "stable", "compatible_result_schemas": ["schema_1"]}
    )
    m_bench = Manifest(
        id="b1",
        tenant_id="tenant_1",
        kind="benchmark",
        manifest_id="bench_1",
        name="Benchmark 1",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={"required_metrics": ["accuracy", "latency"]}
    )
    m_schema = Manifest(
        id="s1",
        tenant_id="tenant_1",
        kind="result_schema",
        manifest_id="schema_1",
        name="Schema 1",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={
            "lifecycle": "stable",
            "extraction_rules": {
                "metrics": {"accuracy": "$.acc"} # misses "latency"
            }
        }
    )
    db_session.add_all([m_tool, m_adapter, m_bench, m_schema])
    db_session.commit()
    
    components = {"external_tool": "tool_1", "benchmark": "bench_1"}
    with pytest.raises(LabLexException) as excinfo:
        auto_resolve_components(components, "tenant_1", db_session)
        
    assert excinfo.value.code == "OUTPUT_CONTRACT_NOT_RESOLVABLE"
    assert excinfo.value.status_code == 422

def test_auto_resolve_output_contract_ambiguous(db_session):
    m_tool = Manifest(
        id="t1",
        tenant_id="tenant_1",
        kind="external_tool",
        manifest_id="tool_1",
        name="Tool 1",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={"compatible_adapters": ["adapter_1"]}
    )
    m_adapter = Manifest(
        id="a1",
        tenant_id="tenant_1",
        kind="adapter",
        manifest_id="adapter_1",
        name="Adapter 1",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={"lifecycle": "stable", "compatible_result_schemas": ["schema_1", "schema_2"]}
    )
    m_bench = Manifest(
        id="b1",
        tenant_id="tenant_1",
        kind="benchmark",
        manifest_id="bench_1",
        name="Benchmark 1",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={"required_metrics": ["accuracy"]}
    )
    m_schema1 = Manifest(
        id="s1",
        tenant_id="tenant_1",
        kind="result_schema",
        manifest_id="schema_1",
        name="Schema 1",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={
            "lifecycle": "stable",
            "extraction_rules": {
                "metrics": {"accuracy": "$.acc"}
            }
        }
    )
    m_schema2 = Manifest(
        id="s2",
        tenant_id="tenant_1",
        kind="result_schema",
        manifest_id="schema_2",
        name="Schema 2",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={
            "lifecycle": "stable",
            "extraction_rules": {
                "metrics": {"accuracy": "$.accuracy"}
            }
        }
    )
    db_session.add_all([m_tool, m_adapter, m_bench, m_schema1, m_schema2])
    db_session.commit()
    
    components = {"external_tool": "tool_1", "benchmark": "bench_1"}
    with pytest.raises(LabLexException) as excinfo:
        auto_resolve_components(components, "tenant_1", db_session)
        
    assert excinfo.value.code == "AMBIGUOUS_OUTPUT_CONTRACT_RESOLUTION"
    assert excinfo.value.status_code == 409

def test_auto_resolve_output_contract_success(db_session):
    m_tool = Manifest(
        id="t1",
        tenant_id="tenant_1",
        kind="external_tool",
        manifest_id="tool_1",
        name="Tool 1",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={"compatible_adapters": ["adapter_1"]}
    )
    m_adapter = Manifest(
        id="a1",
        tenant_id="tenant_1",
        kind="adapter",
        manifest_id="adapter_1",
        name="Adapter 1",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={"lifecycle": "stable", "compatible_result_schemas": ["schema_1"]}
    )
    m_bench = Manifest(
        id="b1",
        tenant_id="tenant_1",
        kind="benchmark",
        manifest_id="bench_1",
        name="Benchmark 1",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={"required_metrics": ["accuracy"]}
    )
    m_schema = Manifest(
        id="s1",
        tenant_id="tenant_1",
        kind="result_schema",
        manifest_id="schema_1",
        name="Schema 1",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={
            "lifecycle": "stable",
            "extraction_rules": {
                "metrics": {"accuracy": "$.acc"}
            }
        }
    )
    db_session.add_all([m_tool, m_adapter, m_bench, m_schema])
    db_session.commit()
    
    components = {"external_tool": "tool_1", "benchmark": "bench_1"}
    resolved = auto_resolve_components(components, "tenant_1", db_session)
    assert resolved["adapter"] == "adapter_1"
    assert resolved["result_schema"] == "schema_1"

def test_auto_resolve_tenant_isolation(db_session):
    # Seed tenant_1 tool/adapter
    m_tool1 = Manifest(
        id="t1",
        tenant_id="tenant_1",
        kind="external_tool",
        manifest_id="tool_1",
        name="Tool 1",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={"compatible_adapters": ["adapter_1"]}
    )
    m_adapter1 = Manifest(
        id="a1",
        tenant_id="tenant_1",
        kind="adapter",
        manifest_id="adapter_1",
        name="Adapter 1",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={"lifecycle": "stable"}
    )
    db_session.add_all([m_tool1, m_adapter1])
    
    # Seed tenant_2 tool (no adapter for tenant_2)
    # Seed tenant_2 tenant
    t2 = Tenant(id="tenant_2", name="Tenant 2")
    db_session.add(t2)
    m_tool2 = Manifest(
        id="t2",
        tenant_id="tenant_2",
        kind="external_tool",
        manifest_id="tool_1",
        name="Tool 1",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={"compatible_adapters": ["adapter_1"]}
    )
    db_session.add(m_tool2)
    db_session.commit()
    
    components = {"external_tool": "tool_1"}
    # Resolves fine for tenant_1
    resolved = auto_resolve_components(components, "tenant_1", db_session)
    assert resolved["adapter"] == "adapter_1"
    
    # Fails for tenant_2 because tenant_2 doesn't have the adapter
    with pytest.raises(LabLexException) as excinfo:
        auto_resolve_components(components, "tenant_2", db_session)
    assert excinfo.value.code == "CONNECTOR_NOT_RESOLVABLE"


def test_get_run_results_admin(db_session):
    from fastapi.testclient import TestClient
    from src.main import app
    from src.models.evaluation import ToolRun, RawResult
    from src.middleware.scoping import get_current_user_membership
    from src.core.database import get_db

    # Override dependencies
    app.dependency_overrides[get_db] = lambda: db_session
    app.dependency_overrides[get_current_user_membership] = lambda: ("user_1", "tenant_1", "admin")

    client = TestClient(app)

    # Seed run & raw results
    run = ToolRun(id="run_test_admin", tenant_id="tenant_1", runspec_id="rs_some", status="completed")
    raw = RawResult(
        id="raw_test_admin",
        tenant_id="tenant_1",
        run_id="run_test_admin",
        storage_path="local://raw_results_admin.json",
        storage_status="expired",
        source_type="adapter"
    )
    db_session.add(run)
    db_session.add(raw)
    db_session.commit()

    response = client.get("/api/v1/runs/run_test_admin/results")
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["raw_result"]["storage_status"] == "expired"
    assert res_data["raw_result"]["storage_path"] == "<masked>"

    # Reset dependency overrides
    app.dependency_overrides.clear()


def test_get_run_results_member(db_session):
    from fastapi.testclient import TestClient
    from src.main import app
    from src.models.evaluation import ToolRun, RawResult
    from src.middleware.scoping import get_current_user_membership
    from src.core.database import get_db

    # Override dependencies
    app.dependency_overrides[get_db] = lambda: db_session
    app.dependency_overrides[get_current_user_membership] = lambda: ("user_1", "tenant_1", "member")

    client = TestClient(app)

    # Seed run & raw results
    run = ToolRun(id="run_test_member", tenant_id="tenant_1", runspec_id="rs_some", status="completed")
    raw = RawResult(
        id="raw_test_member",
        tenant_id="tenant_1",
        run_id="run_test_member",
        storage_path="local://raw_results_member.json",
        storage_status="expired",
        source_type="adapter"
    )
    db_session.add(run)
    db_session.add(raw)
    db_session.commit()

    response = client.get("/api/v1/runs/run_test_member/results")
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["raw_result"]["storage_status"] == "expired"
    assert res_data["raw_result"]["storage_path"] == "<masked>"

    # Reset dependency overrides
    app.dependency_overrides.clear()


def test_sanitize_log_message_directly():
    from src.core.tasks import sanitize_log_message
    
    # 1. local://...
    msg1 = "Output saved to local://backend/raw_storage/temp_storage/new.json"
    assert sanitize_log_message(msg1) == "Output saved to [REDACTED_LOCAL_PATH]"
    
    # 2. tmp/... and /tmp/...
    msg2 = "Temp file at /tmp/scratch/output.txt and another at tmp/test.log"
    assert sanitize_log_message(msg2) == "Temp file at [REDACTED_TEMP_PATH] and another at [REDACTED_TEMP_PATH]"
    
    # 3. /home/..., /mnt/..., /var/...
    msg3 = "Home: /home/user/app, Mnt: /mnt/d/LabLex, Var: /var/log/sys.log"
    assert sanitize_log_message(msg3) == "Home: [REDACTED_PATH], Mnt: [REDACTED_PATH], Var: [REDACTED_PATH]"
    
    # 4. C:\..., D:\...
    msg4 = r"Drive C: C:\Users\test\app.log, Drive D: D:/workspace/project"
    assert sanitize_log_message(msg4) == "Drive C: [REDACTED_PATH], Drive D: [REDACTED_PATH]"
    
    # 5. Normal message without paths
    msg5 = "Execution completed successfully with 0 errors."
    assert sanitize_log_message(msg5) == msg5


def test_publish_progress_sanitization(db_session):
    from src.core.tasks import publish_progress
    from src.models.evaluation import ToolRun, RunEvent
    from src.core.database import SessionLocal
    
    # Seed run
    run = ToolRun(id="run_for_log_test", tenant_id="tenant_1", runspec_id="rs_some", status="queued")
    db_session.add(run)
    db_session.commit()
    
    # Temporarily override SessionLocal to use db_session
    import src.core.tasks
    original_session_local = src.core.tasks.SessionLocal
    src.core.tasks.SessionLocal = lambda: db_session
    
    try:
        # Publish a progress message with multiple path patterns
        msg = "Loading local://dataset.csv, temp at /tmp/file.csv, mnt at /mnt/data, drive at D:\\data.csv"
        publish_progress("run_for_log_test", "running", 50, msg)
        
        # Query RunEvent from DB
        event = db_session.query(RunEvent).filter(RunEvent.run_id == "run_for_log_test").first()
        assert event is not None
        assert event.data["message"] == "Loading [REDACTED_LOCAL_PATH], temp at [REDACTED_TEMP_PATH], mnt at [REDACTED_PATH], drive at [REDACTED_PATH]"
    finally:
        src.core.tasks.SessionLocal = original_session_local


def test_stream_token_authentication_flow(db_session):
    from fastapi.testclient import TestClient
    from src.main import app
    from src.models.evaluation import ToolRun
    from src.middleware.scoping import get_current_user_membership
    from src.core.database import get_db
    from src.core.config import settings
    
    # 1. Setup DB overrides and authenticate user as member of tenant_1
    app.dependency_overrides[get_db] = lambda: db_session
    app.dependency_overrides[get_current_user_membership] = lambda: ("user_1", "tenant_1", "member")
    
    client = TestClient(app)
    
    # Seed a run for tenant_1 and another run for tenant_2
    run1 = ToolRun(id="run_t1", tenant_id="tenant_1", runspec_id="rs_1", status="completed")
    run2 = ToolRun(id="run_t2", tenant_id="tenant_2", runspec_id="rs_2", status="completed")
    db_session.add_all([run1, run2])
    db_session.commit()
    
    # Assert requirement 1: GET /events without token returns 401
    res_no_token = client.get("/api/v1/runs/run_t1/events")
    assert res_no_token.status_code == 401
    assert res_no_token.json()["error"]["code"] == "UNAUTHORIZED"
    
    # Assert requirement 6 (part 1): Requesting token for a run belonging to different tenant (tenant_2) is rejected (404)
    res_token_diff_tenant = client.post("/api/v1/runs/run_t2/stream-token")
    assert res_token_diff_tenant.status_code == 404
    
    # Request valid token 1 for run_t1
    res_token_1 = client.post("/api/v1/runs/run_t1/stream-token")
    assert res_token_1.status_code == 200
    raw_token_1 = res_token_1.json()["stream_token"]
    assert raw_token_1 is not None
    
    # Assert requirement 5: token for different run is rejected (and consumed)
    res_events_diff_run = client.get(f"/api/v1/runs/run_t2/events?stream_token={raw_token_1}")
    assert res_events_diff_run.status_code == 401
    
    # Request valid token 2 for run_t1
    res_token_2 = client.post("/api/v1/runs/run_t1/stream-token")
    assert res_token_2.status_code == 200
    raw_token_2 = res_token_2.json()["stream_token"]
    
    # Assert requirement 2: valid token works (and consumes token 2)
    with client.stream("GET", f"/api/v1/runs/run_t1/events?stream_token={raw_token_2}") as response:
        assert response.status_code == 200
        
    # Assert requirement 3: token reuse rejected
    res_events_reuse = client.get(f"/api/v1/runs/run_t1/events?stream_token={raw_token_2}")
    assert res_events_reuse.status_code == 401
    
    # Assert requirement 4: expired token is rejected
    res_token_exp = client.post("/api/v1/runs/run_t1/stream-token")
    assert res_token_exp.status_code == 200
    raw_token_exp = res_token_exp.json()["stream_token"]
    
    from src.api.runs import IN_MEMORY_TOKENS
    import hashlib
    token_hash = hashlib.sha256(raw_token_exp.encode()).hexdigest()
    if token_hash in IN_MEMORY_TOKENS:
        IN_MEMORY_TOKENS[token_hash]["expires_at"] = 0.0 # set to far past
        
    res_events_expired = client.get(f"/api/v1/runs/run_t1/events?stream_token={raw_token_exp}")
    assert res_events_expired.status_code == 401
    
    # Clean up overrides
    app.dependency_overrides.clear()


def test_compose_runspec_auto_resolution_api(db_session):
    from fastapi.testclient import TestClient
    from src.main import app
    from src.models.evaluation import Manifest, RunSpec
    from src.middleware.scoping import get_current_user_membership
    from src.core.database import get_db

    # 1. Setup DB overrides and authenticate user as member of tenant_1
    app.dependency_overrides[get_db] = lambda: db_session
    app.dependency_overrides[get_current_user_membership] = lambda: ("user_1", "tenant_1", "member")
    
    client = TestClient(app)

    # 2. Seed necessary manifests to enable auto-resolution
    # A. External Tool
    m_tool = Manifest(
        id="t1",
        tenant_id="tenant_1",
        kind="external_tool",
        manifest_id="tool_1",
        name="Tool 1",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={"compatible_adapters": ["adapter_1"]}
    )
    # B. Adapter
    m_adapter = Manifest(
        id="a1",
        tenant_id="tenant_1",
        kind="adapter",
        manifest_id="adapter_1",
        name="Adapter 1",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={"lifecycle": "stable", "compatible_result_schemas": ["schema_1"]}
    )
    # C. Benchmark
    m_bench = Manifest(
        id="b1",
        tenant_id="tenant_1",
        kind="benchmark",
        manifest_id="bench_1",
        name="Benchmark 1",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={"required_metrics": ["accuracy"]}
    )
    # D. Result Schema
    m_schema = Manifest(
        id="s1",
        tenant_id="tenant_1",
        kind="result_schema",
        manifest_id="schema_1",
        name="Schema 1",
        schema_version="1.0",
        manifest_version="1.0.0",
        content={
            "lifecycle": "stable",
            "extraction_rules": {
                "metrics": {
                    "accuracy": {}
                }
            }
        }
    )
    
    db_session.add_all([m_tool, m_adapter, m_bench, m_schema])
    db_session.commit()

    # 3. Post payload with ONLY the 4 components: external_tool, benchmark, target, model
    payload = {
        "components": {
            "external_tool": "tool_1",
            "benchmark": "bench_1",
            "target": "target_1",
            "model": "model_1"
        }
    }
    
    response = client.post("/api/v1/runspecs/compose", json=payload)
    assert response.status_code == 201
    
    # 4. Verify resolved components contain adapter and result_schema
    data = response.json()
    resolved_components = data["components"]
    assert resolved_components["external_tool"] == "tool_1"
    assert resolved_components["benchmark"] == "bench_1"
    assert resolved_components["target"] == "target_1"
    assert resolved_components["model"] == "model_1"
    
    # These must be auto-resolved
    assert resolved_components["adapter"] == "adapter_1"
    assert resolved_components["result_schema"] == "schema_1"
    
    # 5. Verify it is saved in the DB
    runspec_id = data["id"]
    db_runspec = db_session.query(RunSpec).filter(RunSpec.id == runspec_id).first()
    assert db_runspec is not None
    assert db_runspec.components["adapter"] == "adapter_1"
    assert db_runspec.components["result_schema"] == "schema_1"

    app.dependency_overrides.clear()


def test_manual_run_mode_composition_and_execution(db_session, monkeypatch):
    from fastapi.testclient import TestClient
    from src.main import app
    from src.models.evaluation import Manifest, RunSpec, ToolRun, RunEvent
    from src.middleware.scoping import get_current_user_membership
    from src.core.database import get_db

    # 1. Override dependencies
    app.dependency_overrides[get_db] = lambda: db_session
    app.dependency_overrides[get_current_user_membership] = lambda: ("user_1", "tenant_1", "admin")

    client = TestClient(app)

    # Mock Celery delay call to track if it's called
    celery_calls = []
    def mock_delay(run_id):
        celery_calls.append(run_id)
    monkeypatch.setattr("src.core.tasks.run_evaluation_task.delay", mock_delay)

    class SafeSession:
        def __init__(self, session):
            self._session = session
        def __getattr__(self, name):
            return getattr(self._session, name)
        def close(self):
            pass

    # Override SessionLocal in tasks to use testing db_session wrapped in SafeSession
    import src.core.tasks
    original_session_local = src.core.tasks.SessionLocal
    src.core.tasks.SessionLocal = lambda: SafeSession(db_session)

    try:
        # 2. Seed manual benchmark & model
        m_bench = Manifest(
            id="manual_bench_id",
            tenant_id="tenant_1",
            kind="benchmark",
            manifest_id="manual_bench",
            name="Manual Benchmark",
            schema_version="1.0",
            manifest_version="1.0.0",
            content={
                "id": "manual_bench",
                "execution_mode": "manual_external",
                "required_metrics": ["accuracy"],
                "size": 50
            }
        )
        m_model = Manifest(
            id="model_id",
            tenant_id="tenant_1",
            kind="model",
            manifest_id="my_model",
            name="My Model",
            schema_version="1.0",
            manifest_version="1.0.0",
            content={
                "id": "my_model"
            }
        )
        db_session.add_all([m_bench, m_model])
        db_session.commit()

        # 3. Compose runspec
        payload = {
            "components": {
                "benchmark": "manual_bench",
                "model": "my_model"
            }
        }
        response = client.post("/api/v1/runspecs/compose", json=payload)
        assert response.status_code == 201
        data = response.json()
        runspec_id = data["id"]
        assert data["components"] == {"benchmark": "manual_bench", "model": "my_model"}

        # 4. Validate runspec
        response = client.post(f"/api/v1/runspecs/{runspec_id}/validate")
        assert response.status_code == 200

        # 5. Lock runspec
        response = client.post(f"/api/v1/runspecs/{runspec_id}/lock")
        assert response.status_code == 200

        # 6. Trigger run
        response = client.post("/api/v1/runs", json={"runspec_id": runspec_id})
        assert response.status_code == 201
        run_data = response.json()
        assert run_data["status"] == "PENDING_EVIDENCE"
        
        # Assert Celery is not called
        assert len(celery_calls) == 0

        # Assert ToolRun status in database is PENDING_EVIDENCE
        run_id = run_data["id"]
        db_run = db_session.query(ToolRun).filter(ToolRun.id == run_id).first()
        assert db_run is not None
        assert db_run.status == "PENDING_EVIDENCE"

        # Assert initial event published is PENDING_EVIDENCE
        events = db_session.query(RunEvent).filter(RunEvent.run_id == run_id).all()
        assert len(events) == 1
        assert events[0].data["status"] == "PENDING_EVIDENCE"
        assert "awaiting manual evidence" in events[0].data["message"]

    finally:
        src.core.tasks.SessionLocal = original_session_local
        app.dependency_overrides.clear()


def test_non_manual_run_mode_is_blocked_from_production_flow(db_session, monkeypatch):
    from fastapi.testclient import TestClient
    from src.main import app
    from src.models.evaluation import Manifest, RunSpec, ToolRun, RunEvent
    from src.middleware.scoping import get_current_user_membership
    from src.core.database import get_db

    app.dependency_overrides[get_db] = lambda: db_session
    app.dependency_overrides[get_current_user_membership] = lambda: ("user_1", "tenant_1", "admin")

    client = TestClient(app)

    # Mock Celery delay call to track if it's called
    celery_calls = []
    def mock_delay(run_id):
        celery_calls.append(run_id)
    monkeypatch.setattr("src.core.tasks.run_evaluation_task.delay", mock_delay)

    class SafeSession:
        def __init__(self, session):
            self._session = session
        def __getattr__(self, name):
            return getattr(self._session, name)
        def close(self):
            pass

    # Override SessionLocal in tasks to use testing db_session wrapped in SafeSession
    import src.core.tasks
    original_session_local = src.core.tasks.SessionLocal
    src.core.tasks.SessionLocal = lambda: SafeSession(db_session)

    try:
        # Seed automated benchmark & related components
        m_tool = Manifest(
            id="t1",
            tenant_id="tenant_1",
            kind="external_tool",
            manifest_id="tool_1",
            name="Tool 1",
            schema_version="1.0",
            manifest_version="1.0.0",
            content={"id": "tool_1", "compatible_adapters": ["adapter_1"]}
        )
        m_adapter = Manifest(
            id="a1",
            tenant_id="tenant_1",
            kind="adapter",
            manifest_id="adapter_1",
            name="Adapter 1",
            schema_version="1.0",
            manifest_version="1.0.0",
            content={"id": "adapter_1", "compatible_result_schemas": ["schema_1"]}
        )
        m_bench = Manifest(
            id="bench_1",
            tenant_id="tenant_1",
            kind="benchmark",
            manifest_id="bench_1",
            name="Bench 1",
            schema_version="1.0",
            manifest_version="1.0.0",
            content={
                "id": "bench_1",
                "execution_mode": "automated_adapter",
                "required_metrics": ["accuracy"],
                "size": 100
            }
        )
        m_target = Manifest(
            id="target_1",
            tenant_id="tenant_1",
            kind="target",
            manifest_id="target_1",
            name="Target 1",
            schema_version="1.0",
            manifest_version="1.0.0",
            content={"id": "target_1", "provider_id": "prov_1"}
        )
        m_model = Manifest(
            id="model_1",
            tenant_id="tenant_1",
            kind="model",
            manifest_id="model_1",
            name="Model 1",
            schema_version="1.0",
            manifest_version="1.0.0",
            content={"id": "model_1", "provider_id": "prov_1"}
        )
        m_schema = Manifest(
            id="schema_1",
            tenant_id="tenant_1",
            kind="result_schema",
            manifest_id="schema_1",
            name="Schema 1",
            schema_version="1.0",
            manifest_version="1.0.0",
            content={
                "id": "schema_1",
                "extraction_rules": {
                    "metrics": {
                        "accuracy": {}
                    }
                }
            }
        )
        
        db_session.add_all([m_tool, m_adapter, m_bench, m_target, m_model, m_schema])
        db_session.commit()

        # Compose runspec
        payload = {
            "components": {
                "external_tool": "tool_1",
                "benchmark": "bench_1",
                "target": "target_1",
                "model": "model_1"
            }
        }
        response = client.post("/api/v1/runspecs/compose", json=payload)
        assert response.status_code == 201
        data = response.json()
        runspec_id = data["id"]

        # Validate
        response = client.post(f"/api/v1/runspecs/{runspec_id}/validate")
        assert response.status_code == 200

        # Lock
        response = client.post(f"/api/v1/runspecs/{runspec_id}/lock")
        assert response.status_code == 200

        # Triggering a non-manual session is blocked before any background work is queued.
        response = client.post("/api/v1/runs", json={"runspec_id": runspec_id})
        assert response.status_code == 422
        error = response.json()["error"]
        assert error["code"] == "CONTROL_PLANE_ONLY"
        assert "manual external evidence sessions" in error["message"]

        assert celery_calls == []
        assert db_session.query(ToolRun).filter(ToolRun.runspec_id == runspec_id).first() is None
        assert db_session.query(RunEvent).count() == 0
    finally:
        src.core.tasks.SessionLocal = original_session_local
        app.dependency_overrides.clear()


def test_manual_evidence_ingestion_success_no_samples(db_session, monkeypatch):
    import json
    from fastapi.testclient import TestClient
    from src.main import app
    from src.models.evaluation import Manifest, ToolRun, RawResult, NormalizedResult, AuditEvent, RunEvent
    from src.middleware.scoping import get_current_user_membership
    from src.core.database import get_db

    # 1. Override dependencies
    app.dependency_overrides[get_db] = lambda: db_session
    app.dependency_overrides[get_current_user_membership] = lambda: ("user_1", "tenant_1", "admin")

    client = TestClient(app)

    class SafeSession:
        def __init__(self, session):
            self._session = session
        def __getattr__(self, name):
            return getattr(self._session, name)
        def close(self):
            pass

    # Override SessionLocal in tasks
    import src.core.tasks
    original_session_local = src.core.tasks.SessionLocal
    src.core.tasks.SessionLocal = lambda: SafeSession(db_session)

    try:
        # Seed manual benchmark & model
        m_bench = Manifest(
            id="manual_bench_id_2",
            tenant_id="tenant_1",
            kind="benchmark",
            manifest_id="manual_bench_2",
            name="Manual Benchmark 2",
            schema_version="1.0",
            manifest_version="1.0.0",
            content={
                "id": "manual_bench_2",
                "execution_mode": "manual_external",
                "required_metrics": ["accuracy"],
                "size": 50
            }
        )
        m_model = Manifest(
            id="model_id_2",
            tenant_id="tenant_1",
            kind="model",
            manifest_id="my_model_2",
            name="My Model 2",
            schema_version="1.0",
            manifest_version="1.0.0",
            content={
                "id": "my_model_2"
            }
        )
        db_session.add_all([m_bench, m_model])
        db_session.commit()

        # Compose runspec
        payload = {
            "components": {
                "benchmark": "manual_bench_2",
                "model": "my_model_2"
            }
        }
        response = client.post("/api/v1/runspecs/compose", json=payload)
        assert response.status_code == 201
        runspec_id = response.json()["id"]

        # Validate & Lock
        client.post(f"/api/v1/runspecs/{runspec_id}/validate")
        client.post(f"/api/v1/runspecs/{runspec_id}/lock")

        # Trigger run (creates PENDING_EVIDENCE run)
        response = client.post("/api/v1/runs", json={"runspec_id": runspec_id})
        assert response.status_code == 201
        run_id = response.json()["id"]

        # Post evidence
        evidence_payload = {
            "metrics_summary": {
                "accuracy": 0.85,
                "loss": 0.15
            },
            "evidence_metadata": {
                "evidence_package_id": "sub_123",
                "external_position_reference": 5,
                "notes": "Test notes",
                "file_references": ["file1.txt"],
                "screenshot_references": ["screenshot1.png"]
            }
        }
        response = client.post(f"/api/v1/runs/{run_id}/evidence", json=evidence_payload)
        assert response.status_code == 200
        assert response.json()["status"] == "success"

        # Assert status is completed in database
        db_run = db_session.query(ToolRun).filter(ToolRun.id == run_id).first()
        assert db_run.status == "completed"

        # Assert RawResult and NormalizedResult are created
        raw_res = db_session.query(RawResult).filter(RawResult.run_id == run_id).first()
        assert raw_res is not None
        assert raw_res.source_type == "manual"

        norm_res = db_session.query(NormalizedResult).filter(NormalizedResult.run_id == run_id).first()
        assert norm_res is not None
        assert norm_res.metrics_summary == {"accuracy": 0.85, "loss": 0.15}

        # Assert AuditEvent is created
        audit_event = db_session.query(AuditEvent).filter(
            AuditEvent.run_id == run_id if hasattr(AuditEvent, "run_id") else AuditEvent.resource_id == run_id,
            AuditEvent.action == "record_evidence"
        ).first()
        assert audit_event is not None
        assert audit_event.details["run_id"] == run_id
        assert audit_event.details["evidence_recorded"] is True
        assert audit_event.details["has_files"] is True
        assert audit_event.details["file_count"] == 2
        
        # Verify no local path leaks in audit details
        details_str = json.dumps(audit_event.details)
        assert "local://" not in details_str
        assert "minio://" not in details_str
        assert "temp_storage" not in details_str

    finally:
        src.core.tasks.SessionLocal = original_session_local
        app.dependency_overrides.clear()


def test_manual_evidence_ingestion_success_with_samples(db_session, monkeypatch):
    from fastapi.testclient import TestClient
    from src.main import app
    from src.models.evaluation import Manifest, ToolRun, RawResult, NormalizedResult, NormalizedSample
    from src.middleware.scoping import get_current_user_membership
    from src.core.database import get_db

    app.dependency_overrides[get_db] = lambda: db_session
    app.dependency_overrides[get_current_user_membership] = lambda: ("user_1", "tenant_1", "admin")

    client = TestClient(app)

    class SafeSession:
        def __init__(self, session):
            self._session = session
        def __getattr__(self, name):
            return getattr(self._session, name)
        def close(self):
            pass

    import src.core.tasks
    original_session_local = src.core.tasks.SessionLocal
    src.core.tasks.SessionLocal = lambda: SafeSession(db_session)

    try:
        # Seed manual benchmark & model
        m_bench = Manifest(
            id="manual_bench_id_3",
            tenant_id="tenant_1",
            kind="benchmark",
            manifest_id="manual_bench_3",
            name="Manual Benchmark 3",
            schema_version="1.0",
            manifest_version="1.0.0",
            content={
                "id": "manual_bench_3",
                "execution_mode": "manual_external",
                "required_metrics": ["accuracy"],
                "size": 50
            }
        )
        m_model = Manifest(
            id="model_id_3",
            tenant_id="tenant_1",
            kind="model",
            manifest_id="my_model_3",
            name="My Model 3",
            schema_version="1.0",
            manifest_version="1.0.0",
            content={
                "id": "my_model_3"
            }
        )
        db_session.add_all([m_bench, m_model])
        db_session.commit()

        # Compose runspec
        payload = {
            "components": {
                "benchmark": "manual_bench_3",
                "model": "my_model_3"
            }
        }
        response = client.post("/api/v1/runspecs/compose", json=payload)
        runspec_id = response.json()["id"]

        # Validate & Lock
        client.post(f"/api/v1/runspecs/{runspec_id}/validate")
        client.post(f"/api/v1/runspecs/{runspec_id}/lock")

        # Trigger run
        response = client.post("/api/v1/runs", json={"runspec_id": runspec_id})
        run_id = response.json()["id"]

        # Post evidence with samples
        evidence_payload = {
            "metrics_summary": {
                "accuracy": 0.9
            },
            "evidence_metadata": {
                "evidence_package_id": "sub_456"
            },
            "samples": [
                {
                    "sample_id": "sample_1",
                    "input_text": "input one",
                    "expected_output": "expected one",
                    "output_text": "output one",
                    "metrics": {"accuracy": 1.0},
                    "status": "completed",
                    "latency_ms": 120
                },
                {
                    "sample_id": "sample_2",
                    "input_text": "input two",
                    "expected_output": "expected two",
                    "output_text": "output two (wrong)",
                    "metrics": {"accuracy": 0.0},
                    "status": "completed",
                    "latency_ms": 150
                }
            ]
        }
        response = client.post(f"/api/v1/runs/{run_id}/evidence", json=evidence_payload)
        assert response.status_code == 200

        # Assert samples are created in database
        norm_res = db_session.query(NormalizedResult).filter(NormalizedResult.run_id == run_id).first()
        samples = db_session.query(NormalizedSample).filter(NormalizedSample.normalized_result_id == norm_res.id).all()
        assert len(samples) == 2
        
        sample_ids = [s.sample_id for s in samples]
        assert "sample_1" in sample_ids
        assert "sample_2" in sample_ids

        s1 = [s for s in samples if s.sample_id == "sample_1"][0]
        assert s1.input_text == "input one"
        assert s1.expected_output == "expected one"
        assert s1.output_text == "output one"
        assert s1.metrics == {"accuracy": 1.0}
        assert s1.status == "completed"
        assert s1.latency_ms == 120

    finally:
        src.core.tasks.SessionLocal = original_session_local
        app.dependency_overrides.clear()


def test_manual_evidence_ingestion_rejections(db_session, monkeypatch):
    from fastapi.testclient import TestClient
    from src.main import app
    from src.models.evaluation import Manifest, ToolRun
    from src.middleware.scoping import get_current_user_membership
    from src.core.database import get_db

    # 1. Start with tenant_1 user
    app.dependency_overrides[get_db] = lambda: db_session
    app.dependency_overrides[get_current_user_membership] = lambda: ("user_1", "tenant_1", "admin")

    client = TestClient(app)

    class SafeSession:
        def __init__(self, session):
            self._session = session
        def __getattr__(self, name):
            return getattr(self._session, name)
        def close(self):
            pass

    import src.core.tasks
    original_session_local = src.core.tasks.SessionLocal
    src.core.tasks.SessionLocal = lambda: SafeSession(db_session)

    try:
        # Seed manual benchmark & model
        m_bench = Manifest(
            id="manual_bench_id_4",
            tenant_id="tenant_1",
            kind="benchmark",
            manifest_id="manual_bench_4",
            name="Manual Benchmark 4",
            schema_version="1.0",
            manifest_version="1.0.0",
            content={
                "id": "manual_bench_4",
                "execution_mode": "manual_external",
                "required_metrics": ["accuracy"],
                "size": 50
            }
        )
        m_model = Manifest(
            id="model_id_4",
            tenant_id="tenant_1",
            kind="model",
            manifest_id="my_model_4",
            name="My Model 4",
            schema_version="1.0",
            manifest_version="1.0.0",
            content={
                "id": "my_model_4"
            }
        )
        db_session.add_all([m_bench, m_model])
        db_session.commit()

        # Compose runspec
        payload = {
            "components": {
                "benchmark": "manual_bench_4",
                "model": "my_model_4"
            }
        }
        response = client.post("/api/v1/runspecs/compose", json=payload)
        runspec_id = response.json()["id"]

        # Validate & Lock
        client.post(f"/api/v1/runspecs/{runspec_id}/validate")
        client.post(f"/api/v1/runspecs/{runspec_id}/lock")

        # Trigger run
        response = client.post("/api/v1/runs", json={"runspec_id": runspec_id})
        run_id = response.json()["id"]

        # Rejection 1: Call endpoint with wrong tenant_id (should return 404)
        app.dependency_overrides[get_current_user_membership] = lambda: ("user_2", "tenant_2", "admin")
        evidence_payload = {"metrics_summary": {"accuracy": 0.85}}
        response = client.post(f"/api/v1/runs/{run_id}/evidence", json=evidence_payload)
        assert response.status_code == 404

        # Reset tenant to tenant_1
        app.dependency_overrides[get_current_user_membership] = lambda: ("user_1", "tenant_1", "admin")

        # Seed an automated run
        m_tool = Manifest(
            id="t1_rep",
            tenant_id="tenant_1",
            kind="external_tool",
            manifest_id="tool_1_rep",
            name="Tool 1 Rep",
            schema_version="1.0",
            manifest_version="1.0.0",
            content={"id": "tool_1_rep", "compatible_adapters": ["adapter_1_rep"]}
        )
        m_adapter = Manifest(
            id="a1_rep",
            tenant_id="tenant_1",
            kind="adapter",
            manifest_id="adapter_1_rep",
            name="Adapter 1 Rep",
            schema_version="1.0",
            manifest_version="1.0.0",
            content={"id": "adapter_1_rep", "compatible_result_schemas": ["schema_1_rep"]}
        )
        m_bench_auto = Manifest(
            id="bench_auto_rep",
            tenant_id="tenant_1",
            kind="benchmark",
            manifest_id="bench_auto_rep",
            name="Bench Auto Rep",
            schema_version="1.0",
            manifest_version="1.0.0",
            content={
                "id": "bench_auto_rep",
                "execution_mode": "automated_adapter",
                "required_metrics": ["accuracy"],
                "size": 100
            }
        )
        m_target = Manifest(
            id="target_auto_rep",
            tenant_id="tenant_1",
            kind="target",
            manifest_id="target_auto_rep",
            name="Target Auto Rep",
            schema_version="1.0",
            manifest_version="1.0.0",
            content={"id": "target_auto_rep", "provider_id": "prov_1_rep"}
        )
        m_model_auto = Manifest(
            id="model_auto_rep",
            tenant_id="tenant_1",
            kind="model",
            manifest_id="model_auto_rep",
            name="Model Auto Rep",
            schema_version="1.0",
            manifest_version="1.0.0",
            content={"id": "model_auto_rep", "provider_id": "prov_1_rep"}
        )
        m_schema = Manifest(
            id="schema_auto_rep",
            tenant_id="tenant_1",
            kind="result_schema",
            manifest_id="schema_1_rep",
            name="Schema Auto Rep",
            schema_version="1.0",
            manifest_version="1.0.0",
            content={
                "id": "schema_1_rep",
                "extraction_rules": {
                    "metrics": {
                        "accuracy": {}
                    }
                }
            }
        )
        db_session.add_all([m_tool, m_adapter, m_bench_auto, m_target, m_model_auto, m_schema])
        db_session.commit()

        # Compose runspec for automated run
        payload_auto = {
            "components": {
                "external_tool": "tool_1_rep",
                "benchmark": "bench_auto_rep",
                "target": "target_auto_rep",
                "model": "model_auto_rep"
            }
        }
        
        response_comp = client.post("/api/v1/runspecs/compose", json=payload_auto)
        runspec_id_auto = response_comp.json()["id"]
        client.post(f"/api/v1/runspecs/{runspec_id_auto}/validate")
        client.post(f"/api/v1/runspecs/{runspec_id_auto}/lock")
        run_id_auto = "run_auto_evidence_reject"
        db_session.add(ToolRun(
            id=run_id_auto,
            tenant_id="tenant_1",
            runspec_id=runspec_id_auto,
            status="PENDING_EVIDENCE",
        ))
        db_session.commit()

        # Rejection 2: Call endpoint for non-manual run (should return 400)
        response = client.post(f"/api/v1/runs/{run_id_auto}/evidence", json=evidence_payload)
        assert response.status_code == 400
        assert "recording is only allowed for manual_external runs" in response.json()["error"]["message"]

        # Rejection 3: Call endpoint for already completed run (should return 400)
        # First, submit valid evidence for our manual run
        response = client.post(f"/api/v1/runs/{run_id}/evidence", json=evidence_payload)
        assert response.status_code == 200
        
        # Try calling it again (it is now "completed", so it should reject with 400)
        response = client.post(f"/api/v1/runs/{run_id}/evidence", json=evidence_payload)
        assert response.status_code == 400
        assert "must be in PENDING_EVIDENCE status" in response.json()["error"]["message"]

    finally:
        src.core.tasks.SessionLocal = original_session_local
        app.dependency_overrides.clear()


def test_masking_utility_basic_and_nested():
    from src.core.masking import mask_value

    # 1. Basic path formats
    assert mask_value("local://bucket/file.json") == "[REDACTED_LOCAL_PATH]"
    assert mask_value("minio://bucket/file.json") == "[REDACTED_PATH]"
    assert mask_value("backend/temp_storage/x.json") == "[REDACTED_PATH]"
    assert mask_value("Temp at /tmp/workspace") == "Temp at [REDACTED_TEMP_PATH]"
    assert mask_value("Home: /home/user/app") == "Home: [REDACTED_PATH]"
    assert mask_value("Windows: C:\\Users\\seo\\app.py") == "Windows: [REDACTED_PATH]"

    # 2. Dict key and value masking
    d = {
        "C:\\Users\\seo\\temp.json": "minio://bucket/temp.json",
        "run_id": "12345",
        "normal_key": ["local://bucket/file.json", "/tmp/x"]
    }
    expected = {
        "[REDACTED_PATH]": "[REDACTED_PATH]",
        "run_id": "12345",
        "normal_key": ["[REDACTED_LOCAL_PATH]", "[REDACTED_TEMP_PATH]"]
    }
    assert mask_value(d) == expected

    # 3. Preservation of safe normal text and numeric keys/values
    assert mask_value(45.5) == 45.5
    assert mask_value(True) is True
    assert mask_value(None) is None


def test_audit_log_masking_for_member_and_admin(db_session):
    from fastapi.testclient import TestClient
    from src.main import app
    from src.models.evaluation import AuditEvent
    from src.middleware.scoping import get_current_user_membership
    from src.core.database import get_db

    # Clean previous records
    db_session.query(AuditEvent).delete()
    db_session.commit()

    # Seed an AuditEvent with raw paths in details (both key and value)
    ev = AuditEvent(
        id="audit_test_1",
        tenant_id="tenant_1",
        actor_id="user_1",
        action="record_evidence",
        resource_type="run",
        resource_id="run_1",
        details={
            "run_id": "run_1",
            "C:\\Users\\seo\\raw.json": "local://bucket/evidence.json",
            "normal_detail": "success"
        }
    )
    db_session.add(ev)
    db_session.commit()

    # Case A: Fetch audit logs as member
    app.dependency_overrides[get_db] = lambda: db_session
    app.dependency_overrides[get_current_user_membership] = lambda: ("user_1", "tenant_1", "member")
    client = TestClient(app)
    
    response = client.get("/api/v1/audit-logs")
    assert response.status_code == 200
    data = response.json()
    assert len(data["items"]) == 1
    details = data["items"][0]["details"]
    assert details["run_id"] == "run_1"
    assert details["normal_detail"] == "success"
    # Both key and value must be masked!
    assert "[REDACTED_PATH]" in details
    assert details["[REDACTED_PATH]"] == "[REDACTED_LOCAL_PATH]"

    # Case B: Fetch audit logs as admin
    # The masking MUST be role-agnostic (admin is masked too in user-facing responses!)
    app.dependency_overrides[get_current_user_membership] = lambda: ("user_1", "tenant_1", "admin")
    
    response = client.get("/api/v1/audit-logs")
    assert response.status_code == 200
    data = response.json()
    details_admin = data["items"][0]["details"]
    assert details_admin["run_id"] == "run_1"
    assert details_admin["[REDACTED_PATH]"] == "[REDACTED_LOCAL_PATH]"

    # Case C: Check that database raw value is preserved (not modified)
    db_record = db_session.query(AuditEvent).filter(AuditEvent.id == "audit_test_1").first()
    assert "C:\\Users\\seo\\raw.json" in db_record.details
    assert db_record.details["C:\\Users\\seo\\raw.json"] == "local://bucket/evidence.json"

    app.dependency_overrides.clear()


def test_run_details_and_results_masking(db_session):
    from fastapi.testclient import TestClient
    from src.main import app
    from src.models.evaluation import ToolRun, RawResult, NormalizedResult, NormalizedSample
    from src.middleware.scoping import get_current_user_membership
    from src.core.database import get_db

    # Clean previous records
    db_session.query(ToolRun).delete()
    db_session.commit()

    # Seed run, raw result, normalized result, and samples
    run = ToolRun(
        id="run_mask_test_1",
        tenant_id="tenant_1",
        runspec_id="rs_1",
        status="failed",
        error_message="Subprocess failed at C:\\Program Files\\docker\\bin"
    )
    db_session.add(run)
    db_session.commit()

    raw_res = RawResult(
        id="raw_mask_1",
        tenant_id="tenant_1",
        run_id="run_mask_test_1",
        storage_path="minio://bucket/runs/run_mask_test_1/raw.json",
        storage_status="active",
        source_type="manual"
    )
    db_session.add(raw_res)
    db_session.commit()

    norm_res = NormalizedResult(
        id="norm_mask_1",
        tenant_id="tenant_1",
        run_id="run_mask_test_1",
        raw_result_id="raw_mask_1",
        normalization_status="completed",
        warnings=["Failed to resolve /tmp/nonexistent.json"],
        metrics_summary={"accuracy": 0.85}
    )
    db_session.add(norm_res)
    db_session.commit()

    sample = NormalizedSample(
        id="sample_mask_1",
        tenant_id="tenant_1",
        normalized_result_id="norm_mask_1",
        sample_id="s1",
        status="failed",
        error_message="File tmp/data.txt missing",
        metrics={"accuracy": 0.0}
    )
    db_session.add(sample)
    db_session.commit()

    # Fetch as member
    app.dependency_overrides[get_db] = lambda: db_session
    app.dependency_overrides[get_current_user_membership] = lambda: ("user_1", "tenant_1", "member")
    client = TestClient(app)

    # 1. Check GET /runs/{id}
    response = client.get("/api/v1/runs/run_mask_test_1")
    assert response.status_code == 200
    assert response.json()["error_message"] == "Subprocess failed at [REDACTED_PATH]"

    # 2. Check GET /runs/{id}/results
    response = client.get("/api/v1/runs/run_mask_test_1/results")
    assert response.status_code == 200
    data = response.json()
    assert data["raw_result"]["storage_path"] == "<masked>"
    assert data["normalized_result"]["warnings"] == ["Failed to resolve [REDACTED_TEMP_PATH]"]
    assert data["normalized_result"]["samples"][0]["error_message"] == "File [REDACTED_TEMP_PATH] missing"

    # Fetch as admin (should be identical since it's role-agnostic)
    app.dependency_overrides[get_current_user_membership] = lambda: ("user_1", "tenant_1", "admin")
    
    # Check GET /runs/{id} as admin
    response = client.get("/api/v1/runs/run_mask_test_1")
    assert response.status_code == 200
    assert response.json()["error_message"] == "Subprocess failed at [REDACTED_PATH]"

    response = client.get("/api/v1/runs/run_mask_test_1/results")
    assert response.status_code == 200
    data = response.json()
    assert data["raw_result"]["storage_path"] == "<masked>"
    assert data["normalized_result"]["warnings"] == ["Failed to resolve [REDACTED_TEMP_PATH]"]
    assert data["normalized_result"]["samples"][0]["error_message"] == "File [REDACTED_TEMP_PATH] missing"

    app.dependency_overrides.clear()


def test_get_run_results_includes_masked_evidence_metadata(db_session):
    from fastapi.testclient import TestClient
    from src.main import app
    from src.models.evaluation import ToolRun, RawResult, NormalizedResult
    from src.middleware.scoping import get_current_user_membership
    from src.core.database import get_db
    import os
    import json

    # 1. Override dependencies
    app.dependency_overrides[get_db] = lambda: db_session
    app.dependency_overrides[get_current_user_membership] = lambda: ("user_1", "tenant_1", "member")
    client = TestClient(app)

    try:
        fallback_root = tempfile.mkdtemp(prefix="lablex_raw_payload_")
        fallback_dir = os.path.join(fallback_root, "tenant_1")
        os.makedirs(fallback_dir, exist_ok=True)
        fallback_path = os.path.join(fallback_dir, "run_meta_test_1_raw.json")
        
        # Write mock raw payload containing evidence_metadata with local path
        raw_payload = {
            "metrics_summary": {"accuracy": 0.95},
            "evidence_metadata": {
                "evidence_package_id": "sub_1",
                "notes": "Test notes with local://D:/secret/file.txt path references",
                "file_references": ["local://D:/file.txt"],
                "screenshot_references": []
            }
        }
        with open(fallback_path, "w", encoding="utf-8") as f:
            f.write(json.dumps(raw_payload))

        run = ToolRun(
            id="run_meta_test_1",
            tenant_id="tenant_1",
            runspec_id="rs_meta_1",
            status="completed"
        )
        db_session.add(run)
        db_session.commit()

        raw_res = RawResult(
            id="raw_meta_1",
            tenant_id="tenant_1",
            run_id="run_meta_test_1",
            storage_path=f"local://{fallback_path}",
            storage_status="active",
            source_type="manual"
        )
        norm_res = NormalizedResult(
            id="norm_meta_1",
            tenant_id="tenant_1",
            run_id="run_meta_test_1",
            raw_result_id="raw_meta_1",
            normalization_status="completed",
            metrics_summary={"accuracy": 0.95}
        )
        db_session.add_all([raw_res, norm_res])
        db_session.commit()

        # Call GET /runs/{id}/results
        response = client.get("/api/v1/runs/run_meta_test_1/results")
        assert response.status_code == 200
        data = response.json()
        
        # Verify evidence_metadata is present and masked
        assert "evidence_metadata" in data
        assert data["evidence_metadata"] is not None
        assert data["evidence_metadata"]["evidence_package_id"] == "sub_1"
        assert "[REDACTED_LOCAL_PATH]" in data["evidence_metadata"]["notes"]
        assert data["evidence_metadata"]["file_references"] == ["[REDACTED_LOCAL_PATH]"]

    finally:
        app.dependency_overrides.clear()


def test_get_run_results_handles_missing_raw_payload_safely(db_session):
    from fastapi.testclient import TestClient
    from src.main import app
    from src.models.evaluation import ToolRun, RawResult, NormalizedResult
    from src.middleware.scoping import get_current_user_membership
    from src.core.database import get_db

    # 1. Override dependencies
    app.dependency_overrides[get_db] = lambda: db_session
    app.dependency_overrides[get_current_user_membership] = lambda: ("user_1", "tenant_1", "member")
    client = TestClient(app)

    try:
        run = ToolRun(
            id="run_meta_test_2",
            tenant_id="tenant_1",
            runspec_id="rs_meta_2",
            status="completed"
        )
        db_session.add(run)
        db_session.commit()

        # storage_path points to nonexistent file
        raw_res = RawResult(
            id="raw_meta_2",
            tenant_id="tenant_1",
            run_id="run_meta_test_2",
            storage_path="local://D:/nonexistent_file_path.json",
            storage_status="active",
            source_type="manual"
        )
        norm_res = NormalizedResult(
            id="norm_meta_2",
            tenant_id="tenant_1",
            run_id="run_meta_test_2",
            raw_result_id="raw_meta_2",
            normalization_status="completed",
            metrics_summary={"accuracy": 0.95}
        )
        db_session.add_all([raw_res, norm_res])
        db_session.commit()

        # Call GET /runs/{id}/results
        response = client.get("/api/v1/runs/run_meta_test_2/results")
        assert response.status_code == 200
        data = response.json()
        
        # Verify page loads successfully with evidence_metadata set to None or empty
        assert data["evidence_metadata"] is None or data["evidence_metadata"] == {}
    finally:
        app.dependency_overrides.clear()


def test_get_run_results_handles_expired_raw_evidence_safely(db_session):
    from fastapi.testclient import TestClient
    from src.main import app
    from src.models.evaluation import ToolRun, RawResult, NormalizedResult
    from src.middleware.scoping import get_current_user_membership
    from src.core.database import get_db

    # 1. Override dependencies
    app.dependency_overrides[get_db] = lambda: db_session
    app.dependency_overrides[get_current_user_membership] = lambda: ("user_1", "tenant_1", "member")
    client = TestClient(app)

    try:
        run = ToolRun(
            id="run_meta_test_3",
            tenant_id="tenant_1",
            runspec_id="rs_meta_3",
            status="completed"
        )
        db_session.add(run)
        db_session.commit()

        # storage_status is set to expired
        raw_res = RawResult(
            id="raw_meta_3",
            tenant_id="tenant_1",
            run_id="run_meta_test_3",
            storage_path="local://D:/expired_raw.json",
            storage_status="expired",
            source_type="manual"
        )
        norm_res = NormalizedResult(
            id="norm_meta_3",
            tenant_id="tenant_1",
            run_id="run_meta_test_3",
            raw_result_id="raw_meta_3",
            normalization_status="completed",
            metrics_summary={"accuracy": 0.95}
        )
        db_session.add_all([raw_res, norm_res])
        db_session.commit()

        # Call GET /runs/{id}/results
        response = client.get("/api/v1/runs/run_meta_test_3/results")
        assert response.status_code == 200
        data = response.json()
        
        # Verify page loads successfully with evidence_metadata set to None
        assert data["evidence_metadata"] is None
    finally:
        app.dependency_overrides.clear()


def test_audit_logs_resource_id_filter_is_tenant_scoped(db_session):
    from fastapi.testclient import TestClient
    from src.main import app
    from src.models.evaluation import AuditEvent
    from src.middleware.scoping import get_current_user_membership
    from src.core.database import get_db

    try:
        # Create audit events with same resource_id but different tenants
        event1 = AuditEvent(
            id="audit_t1",
            tenant_id="tenant_1",
            actor_id="user_1",
            action="record_evidence",
            resource_type="run",
            resource_id="shared_run_id_999",
            details={"notes": "tenant 1 event"}
        )
        event2 = AuditEvent(
            id="audit_t2",
            tenant_id="tenant_2",
            actor_id="user_2",
            action="record_evidence",
            resource_type="run",
            resource_id="shared_run_id_999",
            details={"notes": "tenant 2 event"}
        )
        db_session.add_all([event1, event2])
        db_session.commit()

        # 1. Query as tenant_1
        app.dependency_overrides[get_db] = lambda: db_session
        app.dependency_overrides[get_current_user_membership] = lambda: ("user_1", "tenant_1", "member")
        client = TestClient(app)

        response = client.get("/api/v1/audit-logs?resource_id=shared_run_id_999")
        assert response.status_code == 200
        items = response.json()["items"]
        assert len(items) == 1
        assert items[0]["id"] == "audit_t1"
        assert items[0]["details"]["notes"] == "tenant 1 event"

        # 2. Query as tenant_2
        app.dependency_overrides[get_current_user_membership] = lambda: ("user_2", "tenant_2", "member")
        response = client.get("/api/v1/audit-logs?resource_id=shared_run_id_999")
        assert response.status_code == 200
        items = response.json()["items"]
        assert len(items) == 1
        assert items[0]["id"] == "audit_t2"
        assert items[0]["details"]["notes"] == "tenant 2 event"
    finally:
        app.dependency_overrides.clear()


def test_create_arena_comparison_success_and_scoping(db_session):
    from fastapi.testclient import TestClient
    from src.main import app
    from src.models.evaluation import ToolRun, NormalizedResult
    from src.middleware.scoping import get_current_user_membership
    from src.core.database import get_db

    # Setup database with completed runs for tenant 1
    # Run 1
    run1 = ToolRun(id="run_arena_1", tenant_id="tenant_1", runspec_id="rs_arena_1", status="completed")
    norm1 = NormalizedResult(id="norm_arena_1", tenant_id="tenant_1", run_id="run_arena_1", raw_result_id="dummy", normalization_status="completed", metrics_summary={"accuracy": 0.8})
    
    # Run 2
    run2 = ToolRun(id="run_arena_2", tenant_id="tenant_1", runspec_id="rs_arena_2", status="completed")
    norm2 = NormalizedResult(id="norm_arena_2", tenant_id="tenant_1", run_id="run_arena_2", raw_result_id="dummy", normalization_status="completed", metrics_summary={"accuracy": 0.9})
    
    # Run 3 (different tenant)
    run3 = ToolRun(id="run_arena_3", tenant_id="tenant_2", runspec_id="rs_arena_3", status="completed")
    norm3 = NormalizedResult(id="norm_arena_3", tenant_id="tenant_2", run_id="run_arena_3", raw_result_id="dummy", normalization_status="completed", metrics_summary={"accuracy": 0.95})

    db_session.add_all([run1, norm1, run2, norm2, run3, norm3])
    db_session.commit()

    # Override dependencies for tenant_1
    app.dependency_overrides[get_db] = lambda: db_session
    app.dependency_overrides[get_current_user_membership] = lambda: ("user_1", "tenant_1", "member")
    client = TestClient(app)

    try:
        # 1. Successful Arena Creation
        payload = {
            "run_ids": ["run_arena_1", "run_arena_2"],
            "name": "Arena Test"
        }
        response = client.post("/api/v1/comparisons/arena", json=payload)
        assert response.status_code == 201
        data = response.json()
        assert data["name"] == "Arena Test"
        assert len(data["runs"]) == 2
        comp_id = data["id"]

        # 2. Get Arena Details
        response = client.get(f"/api/v1/comparisons/arena/{comp_id}")
        assert response.status_code == 200
        details = response.json()
        assert details["name"] == "Arena Test"
        comp_data = details["comparison_data"]
        assert comp_data["total_runs"] == 2
        assert "accuracy" in comp_data["metrics_table"]

        # 3. Create Arena fails if run is not completed (e.g. queue status)
        run_pending = ToolRun(id="run_arena_pending", tenant_id="tenant_1", runspec_id="rs_arena_4", status="queued")
        db_session.add(run_pending)
        db_session.commit()

        bad_payload_status = {
            "run_ids": ["run_arena_1", "run_arena_pending"]
        }
        response = client.post("/api/v1/comparisons/arena", json=bad_payload_status)
        assert response.status_code == 400

        # 4. Cross-tenant comparison is blocked
        bad_payload_tenant = {
            "run_ids": ["run_arena_1", "run_arena_3"]
        }
        response = client.post("/api/v1/comparisons/arena", json=bad_payload_tenant)
        assert response.status_code == 404  # Run 3 is not found/accessible in tenant_1

        # 5. Accessing tenant 1's arena comparison as tenant 2 is blocked
        app.dependency_overrides[get_current_user_membership] = lambda: ("user_2", "tenant_2", "member")
        response = client.get(f"/api/v1/comparisons/arena/{comp_id}")
        assert response.status_code == 404

    finally:
        app.dependency_overrides.clear()
