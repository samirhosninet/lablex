import uuid
from datetime import datetime
from sqlalchemy import CheckConstraint, Column, String, DateTime, ForeignKey, ForeignKeyConstraint, Boolean, Integer, JSON, UniqueConstraint, Index
from sqlalchemy.orm import relationship
from src.core.database import Base

ARENA_TYPES = (
    "competition",
    "benchmark",
    "game_interactive_arena",
    "external_tool_output",
    "human_review",
    "custom_arena",
    "manual_evidence_only",
)

ARENA_STATUSES = ("draft", "incomplete", "ready", "archived")
ARENA_VISIBILITIES = ("private", "team", "organization", "archived")

EVIDENCE_TYPES = (
    "file_reference",
    "screenshot_reference",
    "external_link_reference",
    "manual_score_entry",
    "exported_tool_output_reference",
    "attestation_note",
    "reviewer_note",
    "text_note",
)

EXPECTED_RESULT_VALUE_TYPES = (
    "numeric",
    "text",
    "boolean",
    "categorical",
    "file_reference",
    "link_reference",
)

METRIC_DIRECTIONS = (
    "higher_is_better",
    "lower_is_better",
    "neutral",
    "not_comparable",
)

EVIDENCE_RECORD_TYPES = (
    "screenshot_reference",
    "file_reference",
    "link_reference",
    "text_note",
    "manual_result_value",
    "user_attested_observation",
    "barrier_note",
    "source_reference",
)

EVIDENCE_QUALITY_STATES = (
    "expected",
    "missing",
    "received",
    "needs_review",
    "rejected",
    "masked",
    "archived",
)

EVIDENCE_MASKING_STATUSES = ("not_masked", "masked", "redacted")
EVIDENCE_RETENTION_STATUSES = ("active", "archived", "expired", "deleted")
EVIDENCE_STORAGE_STATUSES = ("referenced", "active", "archived", "expired", "deleted")

NORMALIZED_RESULT_VALUE_TYPES = (
    "numeric",
    "text",
    "boolean",
    "categorical",
    "link_reference",
    "file_reference",
    "external_position_reference",
    "observation",
    "barrier_note",
)
NORMALIZED_RESULT_DIRECTIONS = (
    "higher_is_better",
    "lower_is_better",
    "target_match",
    "informational",
    "not_applicable",
)
NORMALIZED_RESULT_WARNINGS = (
    "missing_source_evidence",
    "non_comparable_unit",
    "user_attested_value",
    "incomplete_value",
    "external_context_required",
    "manually_recorded_value",
)

def _check_values(column_name, values):
    quoted = ", ".join(f"'{value}'" for value in values)
    return f"{column_name} IN ({quoted})"

class SecretRef(Base):
    __tablename__ = "secret_refs"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    tenant_id = Column(String, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(255), nullable=False)
    encrypted_value = Column(String, nullable=False)
    key_version = Column(String(50), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    __table_args__ = (
        UniqueConstraint("tenant_id", "name", name="uq_secret_refs_tenant_name"),
    )

class Manifest(Base):
    __tablename__ = "manifests"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    tenant_id = Column(String, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)
    kind = Column(String(100), nullable=False)
    manifest_id = Column(String(255), nullable=False)
    name = Column(String(255), nullable=False)
    schema_version = Column(String(50), nullable=False)
    manifest_version = Column(String(50), nullable=False)
    deprecated = Column(Boolean, default=False, nullable=False)
    content = Column(JSON, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    __table_args__ = (
        UniqueConstraint("tenant_id", "kind", "manifest_id", name="uq_manifests_tenant_kind_id"),
    )

class ArenaRecord(Base):
    __tablename__ = "arena_records"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    tenant_id = Column(String, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(255), nullable=False)
    arena_type = Column(String(50), nullable=False)
    source_name = Column(String(255), nullable=True)
    source_reference = Column(String(500), nullable=True)
    description = Column(String, nullable=True)
    compatibility_notes = Column(JSON, nullable=True)
    governance_metadata = Column(JSON, nullable=True)
    visibility = Column(String(50), nullable=False, default="private")
    status = Column(String(50), nullable=False, default="draft")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    archived_at = Column(DateTime, nullable=True)
    evidence_requirements = relationship("EvidenceRequirement", back_populates="arena_record", cascade="all, delete-orphan")
    expected_result_fields = relationship("ExpectedResultField", back_populates="arena_record", cascade="all, delete-orphan")
    evidence_records = relationship("EvidenceRecord", back_populates="arena_record", cascade="all, delete-orphan", overlaps="runspec,evidence_records")
    normalized_results = relationship("NormalizedResult", back_populates="arena_record", cascade="all, delete-orphan", overlaps="runspec,normalized_results")

    __table_args__ = (
        CheckConstraint(_check_values("arena_type", ARENA_TYPES), name="ck_arena_records_arena_type"),
        CheckConstraint(_check_values("status", ARENA_STATUSES), name="ck_arena_records_status"),
        CheckConstraint(_check_values("visibility", ARENA_VISIBILITIES), name="ck_arena_records_visibility"),
        UniqueConstraint("id", "tenant_id", name="uq_arena_records_id_tenant_id"),
        Index("ix_arena_records_tenant_id_status", "tenant_id", "status"),
        Index("ix_arena_records_tenant_id_created_at", "tenant_id", "created_at"),
    )


class EvidenceRequirement(Base):
    __tablename__ = "evidence_requirements"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    tenant_id = Column(String, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)
    arena_record_id = Column(String, nullable=False)
    evidence_label = Column(String(255), nullable=False)
    evidence_type = Column(String(50), nullable=False)
    description = Column(String, nullable=True)
    required = Column(Boolean, nullable=False, default=True)
    accepted_formats = Column(JSON, nullable=True)
    source_reference_required = Column(Boolean, nullable=False, default=False)
    manual_evidence_mode = Column(Boolean, nullable=False, default=True)
    example_source_note = Column(String, nullable=True)
    governance_note = Column(String, nullable=True)
    sensitivity_label = Column(String(100), nullable=True)
    display_order = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    arena_record = relationship("ArenaRecord", back_populates="evidence_requirements")

    __table_args__ = (
        CheckConstraint(_check_values("evidence_type", EVIDENCE_TYPES), name="ck_evidence_requirements_evidence_type"),
        ForeignKeyConstraint(["arena_record_id", "tenant_id"], ["arena_records.id", "arena_records.tenant_id"], ondelete="CASCADE"),
        Index("ix_evidence_requirements_arena_record_id", "arena_record_id"),
        Index("ix_evidence_requirements_tenant_id", "tenant_id"),
    )


class ExpectedResultField(Base):
    __tablename__ = "expected_result_fields"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    tenant_id = Column(String, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)
    arena_record_id = Column(String, nullable=False)
    field_label = Column(String(255), nullable=False)
    value_type = Column(String(50), nullable=False)
    required = Column(Boolean, nullable=False, default=True)
    description = Column(String, nullable=True)
    metric_direction = Column(String(50), nullable=False, default="not_comparable")
    units = Column(String(100), nullable=True)
    comparability_group = Column(String(100), nullable=True)
    source_evidence_label = Column(String(255), nullable=True)
    display_priority = Column(Integer, nullable=False, default=0)
    limitations_note = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    arena_record = relationship("ArenaRecord", back_populates="expected_result_fields")

    __table_args__ = (
        CheckConstraint(_check_values("value_type", EXPECTED_RESULT_VALUE_TYPES), name="ck_expected_result_fields_value_type"),
        CheckConstraint(_check_values("metric_direction", METRIC_DIRECTIONS), name="ck_expected_result_fields_metric_direction"),
        ForeignKeyConstraint(["arena_record_id", "tenant_id"], ["arena_records.id", "arena_records.tenant_id"], ondelete="CASCADE"),
        Index("ix_expected_result_fields_arena_record_id", "arena_record_id"),
        Index("ix_expected_result_fields_tenant_id", "tenant_id"),
    )

class RunSpec(Base):
    __tablename__ = "runspecs"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    tenant_id = Column(String, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)
    status = Column(String(50), default="draft", nullable=False) # draft, validated, locked
    components = Column(JSON, nullable=False) # JSON object containing selected IDs (e.g. {"external_tool": "x", ...})
    snapshots = Column(JSON, nullable=True) # Frozen copy of manifests when locked
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    tool_runs = relationship("ToolRun", back_populates="runspec", cascade="all, delete-orphan")
    evidence_records = relationship("EvidenceRecord", back_populates="runspec", cascade="all, delete-orphan", overlaps="arena_record,evidence_records")
    normalized_results = relationship("NormalizedResult", back_populates="runspec", cascade="all, delete-orphan", overlaps="arena_record,normalized_results")

    __table_args__ = (
        UniqueConstraint("id", "tenant_id", name="uq_runspecs_id_tenant_id"),
    )

class Batch(Base):
    __tablename__ = "batches"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    tenant_id = Column(String, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)
    status = Column(String(50), default="pending", nullable=False) # pending, running, completed, partial_failure, failed
    total_runs = Column(Integer, nullable=False, default=0)
    completed_runs = Column(Integer, nullable=False, default=0)
    failed_runs = Column(Integer, nullable=False, default=0)
    max_parallel = Column(Integer, nullable=False, default=3)
    idempotency_key = Column(String(255), nullable=True)
    created_by = Column(String, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    tool_runs = relationship("ToolRun", back_populates="batch")

class ToolRun(Base):
    __tablename__ = "tool_runs"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    tenant_id = Column(String, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)
    runspec_id = Column(String, ForeignKey("runspecs.id", ondelete="CASCADE"), nullable=False)
    batch_id = Column(String, ForeignKey("batches.id", ondelete="SET NULL"), nullable=True)
    status = Column(String(50), default="created", nullable=False) # created, queued, running, completed, failed, normalization_failed
    error_message = Column(String, nullable=True)
    webhook_token = Column(String(255), nullable=True, unique=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    __table_args__ = (
        UniqueConstraint("id", "tenant_id", name="uq_tool_runs_id_tenant_id"),
        Index("ix_tool_runs_tenant_id_status", "tenant_id", "status"),
        Index("ix_tool_runs_tenant_id_created_at", "tenant_id", "created_at"),
    )

    runspec = relationship("RunSpec", back_populates="tool_runs")
    batch = relationship("Batch", back_populates="tool_runs")
    raw_results = relationship("RawResult", back_populates="tool_run", cascade="all, delete-orphan")
    normalized_results = relationship("NormalizedResult", back_populates="tool_run", cascade="all, delete-orphan", overlaps="normalized_results,raw_result")

class EvidenceRecord(Base):
    __tablename__ = "evidence_records"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    tenant_id = Column(String, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)
    runspec_id = Column(String, nullable=True)
    arena_record_id = Column(String, nullable=True)
    display_label = Column(String(255), nullable=False)
    evidence_type = Column(String(50), nullable=False)
    quality_state = Column(String(50), nullable=False, default="received")
    source_note = Column(String, nullable=True)
    user_note = Column(String, nullable=True)
    safe_reference_label = Column(String(255), nullable=True)
    masking_status = Column(String(50), nullable=False, default="not_masked")
    sensitivity_label = Column(String(100), nullable=True)
    retention_status = Column(String(50), nullable=False, default="active")
    storage_status = Column(String(50), nullable=False, default="referenced")
    user_attested = Column(Boolean, nullable=False, default=False)
    recorded_value = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    runspec = relationship("RunSpec", back_populates="evidence_records", overlaps="arena_record,evidence_records")
    arena_record = relationship("ArenaRecord", back_populates="evidence_records", overlaps="runspec,evidence_records")

    __table_args__ = (
        CheckConstraint(_check_values("evidence_type", EVIDENCE_RECORD_TYPES), name="ck_evidence_records_evidence_type"),
        CheckConstraint(_check_values("quality_state", EVIDENCE_QUALITY_STATES), name="ck_evidence_records_quality_state"),
        CheckConstraint(_check_values("masking_status", EVIDENCE_MASKING_STATUSES), name="ck_evidence_records_masking_status"),
        CheckConstraint(_check_values("retention_status", EVIDENCE_RETENTION_STATUSES), name="ck_evidence_records_retention_status"),
        CheckConstraint(_check_values("storage_status", EVIDENCE_STORAGE_STATUSES), name="ck_evidence_records_storage_status"),
        ForeignKeyConstraint(["runspec_id", "tenant_id"], ["runspecs.id", "runspecs.tenant_id"], ondelete="CASCADE"),
        ForeignKeyConstraint(["arena_record_id", "tenant_id"], ["arena_records.id", "arena_records.tenant_id"], ondelete="CASCADE"),
        UniqueConstraint("id", "tenant_id", name="uq_evidence_records_id_tenant_id"),
        Index("ix_evidence_records_tenant_id_quality_state", "tenant_id", "quality_state"),
        Index("ix_evidence_records_tenant_id_created_at", "tenant_id", "created_at"),
        Index("ix_evidence_records_runspec_id", "runspec_id"),
        Index("ix_evidence_records_arena_record_id", "arena_record_id"),
    )

class RawResult(Base):
    __tablename__ = "raw_results"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    tenant_id = Column(String, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)
    run_id = Column(String, ForeignKey("tool_runs.id", ondelete="CASCADE"), nullable=False)
    storage_path = Column(String(500), nullable=False)
    storage_status = Column(String(50), default="active", nullable=False) # active, archived, deleted
    source_type = Column(String(50), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    __table_args__ = (
        UniqueConstraint("id", "tenant_id", name="uq_raw_results_id_tenant_id"),
        Index("ix_raw_results_run_id", "run_id"),
        Index("ix_raw_results_tenant_id_storage_status", "tenant_id", "storage_status"),
    )

    tool_run = relationship("ToolRun", back_populates="raw_results")
    normalized_results = relationship("NormalizedResult", back_populates="raw_result", cascade="all, delete-orphan", overlaps="normalized_results,tool_run")

class NormalizedResult(Base):
    __tablename__ = "normalized_results"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    tenant_id = Column(String, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)
    run_id = Column(String, nullable=False)
    raw_result_id = Column(String, nullable=False)
    runspec_id = Column(String, nullable=True)
    arena_record_id = Column(String, nullable=True)
    source_evidence_record_id = Column(String, nullable=True)
    result_key = Column(String(255), nullable=True)
    value_type = Column(String(50), nullable=True)
    recorded_value = Column(JSON, nullable=True)
    recorded_label = Column(String(255), nullable=True)
    units = Column(String(100), nullable=True)
    direction = Column(String(50), nullable=True)
    limitations_note = Column(String, nullable=True)
    comparability_group = Column(String(100), nullable=True)
    user_attested = Column(Boolean, nullable=False, default=False)
    normalization_warning = Column(String(100), nullable=True)
    normalization_status = Column(String(50), nullable=False) # completed, failed, warnings
    warnings = Column(JSON, nullable=True)
    metrics_summary = Column(JSON, nullable=True) # legacy summary storage for existing run views
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    __table_args__ = (
        CheckConstraint(_check_values("value_type", NORMALIZED_RESULT_VALUE_TYPES), name="ck_normalized_results_value_type"),
        CheckConstraint(_check_values("direction", NORMALIZED_RESULT_DIRECTIONS), name="ck_normalized_results_direction"),
        CheckConstraint(_check_values("normalization_warning", NORMALIZED_RESULT_WARNINGS), name="ck_normalized_results_warning"),
        ForeignKeyConstraint(["run_id", "tenant_id"], ["tool_runs.id", "tool_runs.tenant_id"], ondelete="CASCADE"),
        ForeignKeyConstraint(["raw_result_id", "tenant_id"], ["raw_results.id", "raw_results.tenant_id"], ondelete="CASCADE"),
        ForeignKeyConstraint(["runspec_id", "tenant_id"], ["runspecs.id", "runspecs.tenant_id"], ondelete="CASCADE"),
        ForeignKeyConstraint(["arena_record_id", "tenant_id"], ["arena_records.id", "arena_records.tenant_id"], ondelete="CASCADE"),
        ForeignKeyConstraint(["source_evidence_record_id", "tenant_id"], ["evidence_records.id", "evidence_records.tenant_id"]),
        Index("ix_normalized_results_run_id", "run_id"),
        Index("ix_normalized_results_tenant_id_created_at", "tenant_id", "created_at"),
        Index("ix_normalized_results_source_evidence_record_id", "source_evidence_record_id"),
        Index("ix_normalized_results_tenant_id_result_key", "tenant_id", "result_key"),
    )

    tool_run = relationship("ToolRun", back_populates="normalized_results", overlaps="normalized_results,raw_result")
    raw_result = relationship("RawResult", back_populates="normalized_results", overlaps="normalized_results,tool_run")
    runspec = relationship("RunSpec", back_populates="normalized_results", overlaps="arena_record,normalized_results,raw_result,tool_run")
    arena_record = relationship("ArenaRecord", back_populates="normalized_results", overlaps="runspec,normalized_results,raw_result,tool_run")
    source_evidence_record = relationship("EvidenceRecord", overlaps="arena_record,normalized_results,raw_result,runspec,tool_run")
    samples = relationship("NormalizedSample", back_populates="normalized_result", cascade="all, delete-orphan")

class NormalizedSample(Base):
    __tablename__ = "normalized_samples"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    tenant_id = Column(String, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)
    normalized_result_id = Column(String, ForeignKey("normalized_results.id", ondelete="CASCADE"), nullable=False)
    sample_id = Column(String(255), nullable=False)
    input_text = Column(String, nullable=True)
    expected_output = Column(String, nullable=True)
    output_text = Column(String, nullable=True)
    error_message = Column(String, nullable=True)
    raw_sample_ref = Column(String(500), nullable=True)
    metrics = Column(JSON, nullable=False) # key-value metrics payload e.g. {"score": 1.0}
    status = Column(String(50), nullable=False) # completed, failed
    latency_ms = Column(Integer, nullable=True)
    sample_metadata = Column("metadata", JSON, nullable=True)

    __table_args__ = (
        Index("ix_normalized_samples_normalized_result_id", "normalized_result_id"),
        Index("ix_normalized_samples_tenant_id_status", "tenant_id", "status"),
    )

    normalized_result = relationship("NormalizedResult", back_populates="samples")


class IdempotencyKey(Base):
    __tablename__ = "idempotency_keys"

    key = Column(String(255), primary_key=True)
    tenant_id = Column(String, ForeignKey("tenants.id", ondelete="CASCADE"), primary_key=True)
    response_body = Column(JSON, nullable=True)
    status_code = Column(Integer, nullable=True)
    expires_at = Column(DateTime, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class Comparison(Base):
    __tablename__ = "comparisons"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    tenant_id = Column(String, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(255), nullable=False)
    metrics_delta = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    __table_args__ = (
        Index("ix_comparisons_tenant_id_created_at", "tenant_id", "created_at"),
    )

    items = relationship("ComparisonItem", back_populates="comparison", cascade="all, delete-orphan")


class ComparisonItem(Base):
    __tablename__ = "comparison_items"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    comparison_id = Column(String, ForeignKey("comparisons.id", ondelete="CASCADE"), nullable=False)
    run_id = Column(String, ForeignKey("tool_runs.id", ondelete="CASCADE"), nullable=False)

    comparison = relationship("Comparison", back_populates="items")
    tool_run = relationship("ToolRun")


class AuditEvent(Base):
    __tablename__ = "audit_events"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    tenant_id = Column(String, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)
    actor_id = Column(String(255), nullable=False)
    action = Column(String(100), nullable=False)
    resource_type = Column(String(50), nullable=False)
    resource_id = Column(String(255), nullable=False)
    details = Column(JSON, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)

    __table_args__ = (
        Index("ix_audit_events_tenant_id_timestamp", "tenant_id", "timestamp"),
        Index("ix_audit_events_resource", "resource_type", "resource_id"),
        Index("ix_audit_events_actor_tenant", "actor_id", "tenant_id"),
    )


class TenantQuota(Base):
    __tablename__ = "tenant_quotas"

    tenant_id = Column(String, ForeignKey("tenants.id", ondelete="CASCADE"), primary_key=True)
    max_concurrent_runs = Column(Integer, nullable=False, default=5)
    max_monthly_runs = Column(Integer, nullable=False, default=100)
    rate_limit_per_minute = Column(Integer, nullable=False, default=60)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class TenantRetentionConfig(Base):
    __tablename__ = "tenant_retention_configs"

    tenant_id = Column(String, ForeignKey("tenants.id", ondelete="CASCADE"), primary_key=True)
    raw_results_retention_days = Column(Integer, nullable=False, default=30)
    reports_retention_days = Column(Integer, nullable=False, default=365)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class RunEvent(Base):
    __tablename__ = "run_events"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    run_id = Column(String, ForeignKey("tool_runs.id", ondelete="CASCADE"), nullable=False)
    event_type = Column(String(50), nullable=False, default="message")
    data = Column(JSON, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    __table_args__ = (
        Index("ix_run_events_run_id_created_at", "run_id", "created_at"),
    )

    tool_run = relationship("ToolRun")


from sqlalchemy import event, inspect
from src.core.errors import LabLexException

@event.listens_for(RunSpec, 'before_update')
def enforce_runspec_immutability(mapper, connection, target):
    state = inspect(target)
    db_status = state.committed_state.get('status')
    if db_status in ('locked', 'archived'):
        raise LabLexException(
            code="RUNSPEC_IMMUTABLE",
            message="This evaluation plan is locked or archived and cannot be modified.",
            status_code=409
        )
