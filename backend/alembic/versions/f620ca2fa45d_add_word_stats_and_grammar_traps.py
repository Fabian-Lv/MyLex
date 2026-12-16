"""add_word_stats_and_grammar_traps

Revision ID: f620ca2fa45d
Revises: fa6f4172419d
Create Date: 2026-11-06 13:51:35.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import JSONB

# revision identifiers, used by Alembic.
revision: str = 'f620ca2fa45d'
down_revision: Union[str, None] = 'fa6f4172419d'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Create word_stats table
    op.create_table(
        'word_stats',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('user_id', sa.String(), nullable=False),
        sa.Column('word_id', sa.Integer(), nullable=False),
        sa.Column('times_tested', sa.Integer(), server_default='0', nullable=False),
        sa.Column('times_failed', sa.Integer(), server_default='0', nullable=False),
        sa.Column('error_rate', sa.Float(), server_default='0.0', nullable=False),
        sa.Column('consecutive_correct', sa.Integer(), server_default='0', nullable=False),
        sa.Column('last_practiced_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['word_id'], ['words.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('user_id', 'word_id', name='uq_user_word_stats')
    )
    op.create_index(op.f('ix_word_stats_id'), 'word_stats', ['id'], unique=False)
    op.create_index(op.f('ix_word_stats_user_id'), 'word_stats', ['user_id'], unique=False)
    op.create_index(op.f('ix_word_stats_word_id'), 'word_stats', ['word_id'], unique=False)

    # 2. Create grammar_traps table
    op.create_table(
        'grammar_traps',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('category', sa.String(), nullable=False),
        sa.Column('level', sa.String(), nullable=False),
        sa.Column('language', sa.String(), server_default='en', nullable=False),
        sa.Column('trap_prompt', sa.String(), nullable=False),
        sa.Column('correct_answer', sa.String(), nullable=False),
        sa.Column('common_mistakes', JSONB(), nullable=False),
        sa.Column('explanation', sa.Text(), nullable=False),
        sa.Column('base_form', sa.String(), nullable=True),
        sa.Column('target_form', sa.String(), nullable=True),
        sa.Column('transformation_type', sa.String(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_grammar_traps_id'), 'grammar_traps', ['id'], unique=False)
    op.create_index(op.f('ix_grammar_traps_category'), 'grammar_traps', ['category'], unique=False)
    op.create_index(op.f('ix_grammar_traps_level'), 'grammar_traps', ['level'], unique=False)

    # 3. Create user_trap_stats table
    op.create_table(
        'user_trap_stats',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('user_id', sa.String(), nullable=False),
        sa.Column('trap_id', sa.Integer(), nullable=False),
        sa.Column('times_tested', sa.Integer(), server_default='0', nullable=False),
        sa.Column('times_failed', sa.Integer(), server_default='0', nullable=False),
        sa.Column('error_rate', sa.Float(), server_default='0.0', nullable=False),
        sa.Column('consecutive_correct', sa.Integer(), server_default='0', nullable=False),
        sa.Column('last_practiced_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        sa.ForeignKeyConstraint(['trap_id'], ['grammar_traps.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('user_id', 'trap_id', name='uq_user_trap_stats')
    )
    op.create_index(op.f('ix_user_trap_stats_id'), 'user_trap_stats', ['id'], unique=False)
    op.create_index(op.f('ix_user_trap_stats_user_id'), 'user_trap_stats', ['user_id'], unique=False)
    op.create_index(op.f('ix_user_trap_stats_trap_id'), 'user_trap_stats', ['trap_id'], unique=False)

    # 4. Create error_logs table
    op.create_table(
        'error_logs',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('user_id', sa.String(), nullable=False),
        sa.Column('word_id', sa.Integer(), nullable=True),
        sa.Column('trap_id', sa.Integer(), nullable=True),
        sa.Column('source_exercise', sa.String(), nullable=False),
        sa.Column('error_category', sa.String(), nullable=False),
        sa.Column('user_input', sa.Text(), nullable=True),
        sa.Column('correct_answer', sa.Text(), nullable=True),
        sa.Column('explanation', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        sa.ForeignKeyConstraint(['trap_id'], ['grammar_traps.id'], ondelete='SET NULL'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['word_id'], ['words.id'], ondelete='SET NULL'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_error_logs_id'), 'error_logs', ['id'], unique=False)
    op.create_index(op.f('ix_error_logs_user_id'), 'error_logs', ['user_id'], unique=False)


def downgrade() -> None:
    op.drop_table('error_logs')
    op.drop_table('user_trap_stats')
    op.drop_table('grammar_traps')
    op.drop_table('word_stats')
