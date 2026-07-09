"""add_evidence_received_data_contract

Revision ID: b7f42e1c9a03
Revises: a4d2f9b8c1e6
Create Date: 2026-06-28 00:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "b7f42e1c9a03"
down_revision: Union[str, Sequence[str], None] = "a4d2f9b8c1e6"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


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


def check_values(column_name: str, values: tuple[str, ...]) -> str:
    quoted = ", ".join(f"'{value}'" for value in values)
    return f"{column_name} IN ({quoted})"


def upgrade() -> None:
    """Upgrade schema."""
    with op.batch_alter_table("runspecs") as batch_op:
        batch_op.create_unique_constraint("uq_runspecs_id_tenant_id", ["id", "tenant_id"])

    op.create_table(
        "evidence_records",
        sa.Column("id", sa.String(), nullable=False),
        sa.Column("tenant_id", sa.String(), nullable=False),
        sa.Column("runspec_id", sa.String(), nullable=True),
        sa.Column("arena_record_id", sa.String(), nullable=True),
        sa.Column("display_label", sa.String(length=255), nullable=False),
        sa.Column("evidence_type", sa.String(length=50), nullable=False),
        sa.Column("quality_state", sa.String(length=50), nullable=False),
        sa.Column("source_note", sa.String(), nullable=True),
        sa.Column("user_note", sa.String(), nullable=True),
        sa.Column("safe_reference_label", sa.String(length=255), nullable=True),
        sa.Column("masking_status", sa.String(length=50), nullable=False),
        sa.Column("sensitivity_label", sa.String(length=100), nullable=True),
        sa.Column("retention_status", sa.String(length=50), nullable=False),
        sa.Column("storage_status", sa.String(length=50), nullable=False),
        sa.Column("user_attested", sa.Boolean(), nullable=False),
        sa.Column("recorded_value", sa.JSON(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=True),
        sa.Column("updated_at", sa.DateTime(), nullable=True),
        sa.CheckConstraint(check_values("evidence_type", EVIDENCE_RECORD_TYPES), name="ck_evidence_records_evidence_type"),
        sa.CheckConstraint(check_values("quality_state", EVIDENCE_QUALITY_STATES), name="ck_evidence_records_quality_state"),
        sa.CheckConstraint(check_values("masking_status", EVIDENCE_MASKING_STATUSES), name="ck_evidence_records_masking_status"),
        sa.CheckConstraint(check_values("retention_status", EVIDENCE_RETENTION_STATUSES), name="ck_evidence_records_retention_status"),
        sa.CheckConstraint(check_values("storage_status", EVIDENCE_STORAGE_STATUSES), name="ck_evidence_records_storage_status"),
        sa.ForeignKeyConstraint(["tenant_id"], ["tenants.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["runspec_id", "tenant_id"], ["runspecs.id", "runspecs.tenant_id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["arena_record_id", "tenant_id"], ["arena_records.id", "arena_records.tenant_id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_evidence_records_arena_record_id", "evidence_records", ["arena_record_id"], unique=False)
    op.create_index("ix_evidence_records_runspec_id", "evidence_records", ["runspec_id"], unique=False)
    op.create_index("ix_evidence_records_tenant_id_created_at", "evidence_records", ["tenant_id", "created_at"], unique=False)
    op.create_index("ix_evidence_records_tenant_id_quality_state", "evidence_records", ["tenant_id", "quality_state"], unique=False)

    bind = op.get_bind()
    if bind.dialect.name == "postgresql":
        op.execute("ALTER TABLE evidence_records ENABLE ROW LEVEL SECURITY;")
        op.execute(
            "CREATE POLICY tenant_isolation_policy ON evidence_records "
            "USING (tenant_id = current_setting('app.current_tenant_id', true));"
        )


def downgrade() -> None:
    """Downgrade schema."""
    bind = op.get_bind()
    if bind.dialect.name == "postgresql":
        op.execute("DROP POLICY IF EXISTS tenant_isolation_policy ON evidence_records;")
        op.execute("ALTER TABLE evidence_records DISABLE ROW LEVEL SECURITY;")

    op.drop_index("ix_evidence_records_tenant_id_quality_state", table_name="evidence_records")
    op.drop_index("ix_evidence_records_tenant_id_created_at", table_name="evidence_records")
    op.drop_index("ix_evidence_records_runspec_id", table_name="evidence_records")
    op.drop_index("ix_evidence_records_arena_record_id", table_name="evidence_records")
    op.drop_table("evidence_records")

    with op.batch_alter_table("runspecs") as batch_op:
        batch_op.drop_constraint("uq_runspecs_id_tenant_id", type_="unique")