"""add_webhook_token_to_tool_runs

Revision ID: 5a8278e78680
Revises: 38278e786739
Create Date: 2026-06-25 04:40:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '5a8278e78680'
down_revision: Union[str, Sequence[str], None] = '38278e786739'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.add_column('tool_runs', sa.Column('webhook_token', sa.String(length=255), nullable=True))
    op.create_index('ix_tool_runs_webhook_token', 'tool_runs', ['webhook_token'], unique=True)


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_index('ix_tool_runs_webhook_token', table_name='tool_runs')
    op.drop_column('tool_runs', 'webhook_token')
