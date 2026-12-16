"""add_grammar_jsonb

Revision ID: 12345abcdef1
Revises: 12345abcdef0
Create Date: 2026-06-17 10:55:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '12345abcdef1'
down_revision: Union[str, None] = '12345abcdef0'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # We add the column `grammar` with JSONB type
    op.add_column('words', sa.Column('grammar', postgresql.JSONB(astext_type=sa.Text()), nullable=True, server_default='{}'))


def downgrade() -> None:
    op.drop_column('words', 'grammar')
