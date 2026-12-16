"""add_predefined_exercises_table

Revision ID: c4d5e6f7a8b9
Revises: a2b3c4d5e6f7
Create Date: 2026-12-15 10:40:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = 'c4d5e6f7a8b9'
down_revision: Union[str, None] = 'a2b3c4d5e6f7'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    conn = op.get_bind()
    inspector = sa.inspect(conn)
    if 'predefined_exercises' not in inspector.get_table_names():
        op.create_table(
            'predefined_exercises',
            sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
            sa.Column('topic_slug', sa.String(), nullable=False),
            sa.Column('exercise_type', sa.String(), nullable=False),
            sa.Column('language', sa.String(), server_default='en', nullable=False),
            sa.Column(
                'content',
                sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), 'postgresql'),
                nullable=False,
            ),
            sa.Column('level', sa.String(), server_default='B2', nullable=False),
            sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
            sa.PrimaryKeyConstraint('id'),
        )
        op.create_index(op.f('ix_predefined_exercises_id'), 'predefined_exercises', ['id'], unique=False)
        op.create_index(op.f('ix_predefined_exercises_topic_slug'), 'predefined_exercises', ['topic_slug'], unique=False)
        op.create_index(op.f('ix_predefined_exercises_exercise_type'), 'predefined_exercises', ['exercise_type'], unique=False)
        op.create_index(op.f('ix_predefined_exercises_language'), 'predefined_exercises', ['language'], unique=False)


def downgrade() -> None:
    op.drop_index(op.f('ix_predefined_exercises_language'), table_name='predefined_exercises')
    op.drop_index(op.f('ix_predefined_exercises_exercise_type'), table_name='predefined_exercises')
    op.drop_index(op.f('ix_predefined_exercises_topic_slug'), table_name='predefined_exercises')
    op.drop_index(op.f('ix_predefined_exercises_id'), table_name='predefined_exercises')
    op.drop_table('predefined_exercises')
