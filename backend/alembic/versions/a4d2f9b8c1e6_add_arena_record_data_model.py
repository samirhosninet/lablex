"""add_arena_record_data_model

Revision ID: a4d2f9b8c1e6
Revises: 5a8278e78680
Create Date: 2026-06-27 00:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "a4d2f9b8c1e6"
down_revision: Union[str, Sequence[str], None] = "5a8278e78680"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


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


def check_values(column_name: str, values: tuple[str, ...]) -> str:
    quoted = ", ".join(f"'{value}'" for value in values)
    return f"{column_name} IN ({quoted})"


def upgrade() -> None:
    """Upgrade schema."""
    op.create_table(
        "arena_records",
        sa.Column("id", sa.String(), nullable=False),
        sa.Column("tenant_id", sa.String(), nullable=False),
        sa.Column("name", sa.String(length=255), nullable=False),
        sa.Column("arena_type", sa.String(length=50), nullable=False),
        sa.Column("source_name", sa.String(length=255), nullable=True),
        sa.Column("source_reference", sa.String(length=500), nullable=True),
        sa.Column("description", sa.String(), nullable=True),
        sa.Column("compatibility_notes", sa.JSON(), nullable=True),
        sa.Column("governance_metadata", sa.JSON(), nullable=True),
        sa.Column("visibility", sa.String(length=50), nullable=False),
        sa.Column("status", sa.String(length=50), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=True),
        sa.Column("updated_at", sa.DateTime(), nullable=True),
        sa.Column("archived_at", sa.DateTime(), nullable=True),
        sa.CheckConstraint(check_values("arena_type", ARENA_TYPES), name="ck_arena_records_arena_type"),
        sa.CheckConstraint(check_values("status", ARENA_STATUSES), name="ck_arena_records_status"),
        sa.CheckConstraint(check_values("visibility", ARENA_VISIBILITIES), name="ck_arena_records_visibility"),
        sa.ForeignKeyConstraint(["tenant_id"], ["tenants.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("id", "tenant_id", name="uq_arena_records_id_tenant_id"),
    )
    op.create_index("ix_arena_records_tenant_id_created_at", "arena_records", ["tenant_id", "created_at"], unique=False)
    op.create_index("ix_arena_records_tenant_id_status", "arena_records", ["tenant_id", "status"], unique=False)

    op.create_table(
        "evidence_requirements",
        sa.Column("id", sa.String(), nullable=False),
        sa.Column("tenant_id", sa.String(), nullable=False),
        sa.Column("arena_record_id", sa.String(), nullable=False),
        sa.Column("evidence_label", sa.String(length=255), nullable=False),
        sa.Column("evidence_type", sa.String(length=50), nullable=False),
        sa.Column("description", sa.String(), nullable=True),
        sa.Column("required", sa.Boolean(), nullable=False),
        sa.Column("accepted_formats", sa.JSON(), nullable=True),
        sa.Column("source_reference_required", sa.Boolean(), nullable=False),
        sa.Column("manual_evidence_mode", sa.Boolean(), nullable=False),
        sa.Column("example_source_note", sa.String(), nullable=True),
        sa.Column("governance_note", sa.String(), nullable=True),
        sa.Column("sensitivity_label", sa.String(length=100), nullable=True),
        sa.Column("display_order", sa.Integer(), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=True),
        sa.Column("updated_at", sa.DateTime(), nullable=True),
        sa.CheckConstraint(check_values("evidence_type", EVIDENCE_TYPES), name="ck_evidence_requirements_evidence_type"),
        sa.ForeignKeyConstraint(["arena_record_id", "tenant_id"], ["arena_records.id", "arena_records.tenant_id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["tenant_id"], ["tenants.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_evidence_requirements_arena_record_id", "evidence_requirements", ["arena_record_id"], unique=False)
    op.create_index("ix_evidence_requirements_tenant_id", "evidence_requirements", ["tenant_id"], unique=False)

    op.create_table(
        "expected_result_fields",
        sa.Column("id", sa.String(), nullable=False),
        sa.Column("tenant_id", sa.String(), nullable=False),
        sa.Column("arena_record_id", sa.String(), nullable=False),
        sa.Column("field_label", sa.String(length=255), nullable=False),
        sa.Column("value_type", sa.String(length=50), nullable=False),
        sa.Column("required", sa.Boolean(), nullable=False),
        sa.Column("description", sa.String(), nullable=True),
        sa.Column("metric_direction", sa.String(length=50), nullable=False),
        sa.Column("units", sa.String(length=100), nullable=True),
        sa.Column("comparability_group", sa.String(length=100), nullable=True),
        sa.Column("source_evidence_label", sa.String(length=255), nullable=True),
        sa.Column("display_priority", sa.Integer(), nullable=False),
        sa.Column("limitations_note", sa.String(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=True),
        sa.Column("updated_at", sa.DateTime(), nullable=True),
        sa.CheckConstraint(check_values("value_type", EXPECTED_RESULT_VALUE_TYPES), name="ck_expected_result_fields_value_type"),
        sa.CheckConstraint(check_values("metric_direction", METRIC_DIRECTIONS), name="ck_expected_result_fields_metric_direction"),
        sa.ForeignKeyConstraint(["arena_record_id", "tenant_id"], ["arena_records.id", "arena_records.tenant_id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["tenant_id"], ["tenants.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_expected_result_fields_arena_record_id", "expected_result_fields", ["arena_record_id"], unique=False)
    op.create_index("ix_expected_result_fields_tenant_id", "expected_result_fields", ["tenant_id"], unique=False)

    bind = op.get_bind()
    if bind.dialect.name == "postgresql":
        for table_name in ("arena_records", "evidence_requirements", "expected_result_fields"):
            op.execute(f"ALTER TABLE {table_name} ENABLE ROW LEVEL SECURITY;")
            op.execute(
                f"CREATE POLICY tenant_isolation_policy ON {table_name} "
                "USING (tenant_id = current_setting('app.current_tenant_id', true));"
            )


def downgrade() -> None:
    """Downgrade schema."""
    bind = op.get_bind()
    if bind.dialect.name == "postgresql":
        for table_name in ("expected_result_fields", "evidence_requirements", "arena_records"):
            op.execute(f"DROP POLICY IF EXISTS tenant_isolation_policy ON {table_name};")
            op.execute(f"ALTER TABLE {table_name} DISABLE ROW LEVEL SECURITY;")

    op.drop_index("ix_expected_result_fields_tenant_id", table_name="expected_result_fields")
    op.drop_index("ix_expected_result_fields_arena_record_id", table_name="expected_result_fields")
    op.drop_table("expected_result_fields")
    op.drop_index("ix_evidence_requirements_tenant_id", table_name="evidence_requirements")
    op.drop_index("ix_evidence_requirements_arena_record_id", table_name="evidence_requirements")
    op.drop_table("evidence_requirements")
    op.drop_index("ix_arena_records_tenant_id_status", table_name="arena_records")
    op.drop_index("ix_arena_records_tenant_id_created_at", table_name="arena_records")
    op.drop_table("arena_records")
