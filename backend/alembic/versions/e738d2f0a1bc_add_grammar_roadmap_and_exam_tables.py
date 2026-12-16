"""add_grammar_roadmap_and_exam_tables

Revision ID: e738d2f0a1bc
Revises: f620ca2fa45d
Create Date: 2026-11-22 17:45:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import JSONB

# revision identifiers, used by Alembic.
revision: str = 'e738d2f0a1bc'
down_revision: Union[str, None] = 'f620ca2fa45d'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 0. Add is_admin column to users
    conn = op.get_bind()
    inspector = sa.inspect(conn)
    existing_columns = [col['name'] for col in inspector.get_columns('users')]
    if 'is_admin' not in existing_columns:
        op.add_column('users', sa.Column('is_admin', sa.Boolean(), server_default='false', nullable=False))

    # 1. Create grammar_topic_questions table
    op.create_table(
        'grammar_topic_questions',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('topic_slug', sa.String(), nullable=False),
        sa.Column('question_type', sa.String(), nullable=False),
        sa.Column('level', sa.String(), server_default='B2', nullable=False),
        sa.Column('stem', sa.Text(), nullable=False),
        sa.Column('options', sa.JSON().with_variant(JSONB, 'postgresql'), nullable=True),
        sa.Column('correct_answer', sa.String(), nullable=False),
        sa.Column('explanation', sa.Text(), nullable=True),
        sa.Column('hint', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_grammar_topic_questions_id'), 'grammar_topic_questions', ['id'], unique=False)
    op.create_index(op.f('ix_grammar_topic_questions_topic_slug'), 'grammar_topic_questions', ['topic_slug'], unique=False)
    op.create_index(op.f('ix_grammar_topic_questions_question_type'), 'grammar_topic_questions', ['question_type'], unique=False)

    # 2. Create user_topic_progress table
    op.create_table(
        'user_topic_progress',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('user_id', sa.String(), nullable=False),
        sa.Column('topic_slug', sa.String(), nullable=False),
        sa.Column('status', sa.String(), server_default='locked', nullable=False),
        sa.Column('exercises_done', sa.Integer(), server_default='0', nullable=False),
        sa.Column('practice_done', sa.Integer(), server_default='0', nullable=False),
        sa.Column('mastery_score', sa.Float(), server_default='0.0', nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('user_id', 'topic_slug', name='uq_user_topic_progress')
    )
    op.create_index(op.f('ix_user_topic_progress_id'), 'user_topic_progress', ['id'], unique=False)
    op.create_index(op.f('ix_user_topic_progress_user_id'), 'user_topic_progress', ['user_id'], unique=False)
    op.create_index(op.f('ix_user_topic_progress_topic_slug'), 'user_topic_progress', ['topic_slug'], unique=False)

    # 3. Create exam_exercises table
    op.create_table(
        'exam_exercises',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('section', sa.String(), nullable=False),
        sa.Column('content', sa.JSON().with_variant(JSONB, 'postgresql'), nullable=False),
        sa.Column('level', sa.String(), server_default='B2', nullable=False),
        sa.Column('used_count', sa.Integer(), server_default='0', nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_exam_exercises_id'), 'exam_exercises', ['id'], unique=False)
    op.create_index(op.f('ix_exam_exercises_section'), 'exam_exercises', ['section'], unique=False)

    # 4. Create speaking_exercises table
    op.create_table(
        'speaking_exercises',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('part', sa.Integer(), nullable=False),
        sa.Column('prompt', sa.Text(), nullable=False),
        sa.Column('image1_url', sa.String(), nullable=True),
        sa.Column('image2_url', sa.String(), nullable=True),
        sa.Column('options', sa.JSON().with_variant(JSONB, 'postgresql'), nullable=True),
        sa.Column('discussion_q', sa.JSON().with_variant(JSONB, 'postgresql'), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_speaking_exercises_id'), 'speaking_exercises', ['id'], unique=False)
    op.create_index(op.f('ix_speaking_exercises_part'), 'speaking_exercises', ['part'], unique=False)


def downgrade() -> None:
    op.drop_index(op.f('ix_speaking_exercises_part'), table_name='speaking_exercises')
    op.drop_index(op.f('ix_speaking_exercises_id'), table_name='speaking_exercises')
    op.drop_table('speaking_exercises')

    op.drop_index(op.f('ix_exam_exercises_section'), table_name='exam_exercises')
    op.drop_index(op.f('ix_exam_exercises_id'), table_name='exam_exercises')
    op.drop_table('exam_exercises')

    op.drop_index(op.f('ix_user_topic_progress_topic_slug'), table_name='user_topic_progress')
    op.drop_index(op.f('ix_user_topic_progress_user_id'), table_name='user_topic_progress')
    op.drop_index(op.f('ix_user_topic_progress_id'), table_name='user_topic_progress')
    op.drop_table('user_topic_progress')

    op.drop_index(op.f('ix_grammar_topic_questions_question_type'), table_name='grammar_topic_questions')
    op.drop_index(op.f('ix_grammar_topic_questions_topic_slug'), table_name='grammar_topic_questions')
    op.drop_index(op.f('ix_grammar_topic_questions_id'), table_name='grammar_topic_questions')
    op.drop_table('grammar_topic_questions')

    conn = op.get_bind()
    inspector = sa.inspect(conn)
    existing_columns = [col['name'] for col in inspector.get_columns('users')]
    if 'is_admin' in existing_columns:
        op.drop_column('users', 'is_admin')
