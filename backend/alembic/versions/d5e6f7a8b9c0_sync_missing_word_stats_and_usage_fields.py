"""sync_missing_word_stats_and_usage_fields

Revision ID: d5e6f7a8b9c0
Revises: c4d5e6f7a8b9
Create Date: 2026-12-23 11:45:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = 'd5e6f7a8b9c0'
down_revision: Union[str, None] = 'c4d5e6f7a8b9'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    conn = op.get_bind()
    inspector = sa.inspect(conn)
    tables = inspector.get_table_names()

    # 1. Add missing columns to error_logs
    if 'error_logs' in tables:
        error_log_cols = {col['name'] for col in inspector.get_columns('error_logs')}
        if 'error_type' not in error_log_cols:
            op.add_column('error_logs', sa.Column('error_type', sa.String(), server_default='word', nullable=True))
        if 'word_name' not in error_log_cols:
            op.add_column('error_logs', sa.Column('word_name', sa.String(), nullable=True))
        if 'exercise_data' not in error_log_cols:
            op.add_column(
                'error_logs',
                sa.Column(
                    'exercise_data',
                    sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), 'postgresql'),
                    nullable=True,
                ),
            )

    # 2. Add missing column to user_usages
    if 'user_usages' in tables:
        usage_cols = {col['name'] for col in inspector.get_columns('user_usages')}
        if 'daily_ai_tts' not in usage_cols:
            op.add_column('user_usages', sa.Column('daily_ai_tts', sa.Integer(), server_default='0', nullable=True))

    # 3. Create missing user_exercise_history table
    if 'user_exercise_history' not in tables:
        op.create_table(
            'user_exercise_history',
            sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
            sa.Column('user_id', sa.String(), nullable=False),
            sa.Column('exercise_type', sa.String(), nullable=False),
            sa.Column('exercise_key', sa.String(), nullable=False),
            sa.Column('attempts', sa.Integer(), server_default='1', nullable=False),
            sa.Column('times_failed', sa.Integer(), server_default='0', nullable=False),
            sa.Column('last_is_correct', sa.Boolean(), server_default='true', nullable=False),
            sa.Column('last_completed_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
            sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
            sa.PrimaryKeyConstraint('id'),
            sa.UniqueConstraint('user_id', 'exercise_type', 'exercise_key', name='uq_user_exercise_history'),
        )
        op.create_index(op.f('ix_user_exercise_history_id'), 'user_exercise_history', ['id'], unique=False)
        op.create_index(op.f('ix_user_exercise_history_user_id'), 'user_exercise_history', ['user_id'], unique=False)
        op.create_index(op.f('ix_user_exercise_history_exercise_type'), 'user_exercise_history', ['exercise_type'], unique=False)
        op.create_index(op.f('ix_user_exercise_history_exercise_key'), 'user_exercise_history', ['exercise_key'], unique=False)


def downgrade() -> None:
    op.drop_index(op.f('ix_user_exercise_history_exercise_key'), table_name='user_exercise_history')
    op.drop_index(op.f('ix_user_exercise_history_exercise_type'), table_name='user_exercise_history')
    op.drop_index(op.f('ix_user_exercise_history_user_id'), table_name='user_exercise_history')
    op.drop_index(op.f('ix_user_exercise_history_id'), table_name='user_exercise_history')
    op.drop_table('user_exercise_history')

    op.drop_column('user_usages', 'daily_ai_tts')

    op.drop_column('error_logs', 'exercise_data')
    op.drop_column('error_logs', 'word_name')
    op.drop_column('error_logs', 'error_type')
