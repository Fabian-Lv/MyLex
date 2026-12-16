"""add_error_log_resolution_fields

Revision ID: a2b3c4d5e6f7
Revises: e738d2f0a1bc
Create Date: 2026-12-11 12:20:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = 'a2b3c4d5e6f7'
down_revision: Union[str, None] = 'e738d2f0a1bc'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    conn = op.get_bind()
    inspector = sa.inspect(conn)
    existing = [col['name'] for col in inspector.get_columns('error_logs')]
    if 'is_resolved' not in existing:
        op.add_column('error_logs', sa.Column('is_resolved', sa.Boolean(), server_default='false', nullable=False))
    if 'times_practiced' not in existing:
        op.add_column('error_logs', sa.Column('times_practiced', sa.Integer(), server_default='0', nullable=False))
    if 'resolved_at' not in existing:
        op.add_column('error_logs', sa.Column('resolved_at', sa.DateTime(timezone=True), nullable=True))


def downgrade() -> None:
    op.drop_column('error_logs', 'resolved_at')
    op.drop_column('error_logs', 'times_practiced')
    op.drop_column('error_logs', 'is_resolved')
