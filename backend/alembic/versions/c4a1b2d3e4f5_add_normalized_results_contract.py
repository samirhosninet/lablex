"""add_normalized_results_contract

Revision ID: c4a1b2d3e4f5
Revises: b7f42e1c9a03
Create Date: 2026-06-28 00:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "c4a1b2d3e4f5"
down_revision: Union[str, Sequence[str], None] = "b7f42e1c9a03"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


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


def check_values(column_name: str, values: tuple[str, ...]) -> str:
    quoted = ", ".join(f"'{value}'" for value in values)
    return f"{column_name} IN ({quoted})"


def upgrade() -> None:
    """Upgrade schema."""
    with op.batch_alter_table("tool_runs") as batch_op:
        batch_op.create_unique_constraint("uq_tool_runs_id_tenant_id", ["id", "tenant_id"])

    with op.batch_alter_table("raw_results") as batch_op:
        batch_op.create_unique_constraint("uq_raw_results_id_tenant_id", ["id", "tenant_id"])

    with op.batch_alter_table("evidence_records") as batch_op:
        batch_op.create_unique_constraint("uq_evidence_records_id_tenant_id", ["id", "tenant_id"])

    with op.batch_alter_table("normalized_results") as batch_op:
        batch_op.add_column(sa.Column("runspec_id", sa.String(), nullable=True))
        batch_op.add_column(sa.Column("arena_record_id", sa.String(), nullable=True))
        batch_op.add_column(sa.Column("source_evidence_record_id", sa.String(), nullable=True))
        batch_op.add_column(sa.Column("result_key", sa.String(length=255), nullable=True))
        batch_op.add_column(sa.Column("value_type", sa.String(length=50), nullable=True))
        batch_op.add_column(sa.Column("recorded_value", sa.JSON(), nullable=True))
        batch_op.add_column(sa.Column("recorded_label", sa.String(length=255), nullable=True))
        batch_op.add_column(sa.Column("units", sa.String(length=100), nullable=True))
        batch_op.add_column(sa.Column("direction", sa.String(length=50), nullable=True))
        batch_op.add_column(sa.Column("limitations_note", sa.String(), nullable=True))
        batch_op.add_column(sa.Column("comparability_group", sa.String(length=100), nullable=True))
        batch_op.add_column(sa.Column("user_attested", sa.Boolean(), nullable=False, server_default=sa.false()))
        batch_op.add_column(sa.Column("normalization_warning", sa.String(length=100), nullable=True))
        batch_op.create_check_constraint("ck_normalized_results_value_type", check_values("value_type", NORMALIZED_RESULT_VALUE_TYPES))
        batch_op.create_check_constraint("ck_normalized_results_direction", check_values("direction", NORMALIZED_RESULT_DIRECTIONS))
        batch_op.create_check_constraint("ck_normalized_results_warning", check_values("normalization_warning", NORMALIZED_RESULT_WARNINGS))
        batch_op.create_foreign_key(
            "fk_normalized_results_run_tenant",
            "tool_runs",
            ["run_id", "tenant_id"],
            ["id", "tenant_id"],
            ondelete="CASCADE",
        )
        batch_op.create_foreign_key(
            "fk_normalized_results_raw_result_tenant",
            "raw_results",
            ["raw_result_id", "tenant_id"],
            ["id", "tenant_id"],
            ondelete="CASCADE",
        )
        batch_op.create_foreign_key(
            "fk_normalized_results_runspec_tenant",
            "runspecs",
            ["runspec_id", "tenant_id"],
            ["id", "tenant_id"],
            ondelete="CASCADE",
        )
        batch_op.create_foreign_key(
            "fk_normalized_results_arena_record_tenant",
            "arena_records",
            ["arena_record_id", "tenant_id"],
            ["id", "tenant_id"],
            ondelete="CASCADE",
        )
        batch_op.create_foreign_key(
            "fk_normalized_results_source_evidence_tenant",
            "evidence_records",
            ["source_evidence_record_id", "tenant_id"],
            ["id", "tenant_id"],
        )

    op.create_index("ix_normalized_results_source_evidence_record_id", "normalized_results", ["source_evidence_record_id"], unique=False)
    op.create_index("ix_normalized_results_tenant_id_result_key", "normalized_results", ["tenant_id", "result_key"], unique=False)


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_index("ix_normalized_results_tenant_id_result_key", table_name="normalized_results")
    op.drop_index("ix_normalized_results_source_evidence_record_id", table_name="normalized_results")

    with op.batch_alter_table("normalized_results") as batch_op:
        batch_op.drop_constraint("fk_normalized_results_source_evidence_tenant", type_="foreignkey")
        batch_op.drop_constraint("fk_normalized_results_arena_record_tenant", type_="foreignkey")
        batch_op.drop_constraint("fk_normalized_results_runspec_tenant", type_="foreignkey")
        batch_op.drop_constraint("fk_normalized_results_raw_result_tenant", type_="foreignkey")
        batch_op.drop_constraint("fk_normalized_results_run_tenant", type_="foreignkey")
        batch_op.drop_constraint("ck_normalized_results_warning", type_="check")
        batch_op.drop_constraint("ck_normalized_results_direction", type_="check")
        batch_op.drop_constraint("ck_normalized_results_value_type", type_="check")
        batch_op.drop_column("normalization_warning")
        batch_op.drop_column("user_attested")
        batch_op.drop_column("comparability_group")
        batch_op.drop_column("limitations_note")
        batch_op.drop_column("direction")
        batch_op.drop_column("units")
        batch_op.drop_column("recorded_label")
        batch_op.drop_column("recorded_value")
        batch_op.drop_column("value_type")
        batch_op.drop_column("result_key")
        batch_op.drop_column("source_evidence_record_id")
        batch_op.drop_column("arena_record_id")
        batch_op.drop_column("runspec_id")

    with op.batch_alter_table("evidence_records") as batch_op:
        batch_op.drop_constraint("uq_evidence_records_id_tenant_id", type_="unique")

    with op.batch_alter_table("raw_results") as batch_op:
        batch_op.drop_constraint("uq_raw_results_id_tenant_id", type_="unique")

    with op.batch_alter_table("tool_runs") as batch_op:
        batch_op.drop_constraint("uq_tool_runs_id_tenant_id", type_="unique")
