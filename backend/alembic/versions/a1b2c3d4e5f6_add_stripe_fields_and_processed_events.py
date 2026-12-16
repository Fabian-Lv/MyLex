"""Add Stripe fields and processed events table

Revision ID: a1b2c3d4e5f6
Revises: 8ad721966206
Create Date: 2026-08-31 11:18:00.000000

"""
from alembic import op
import sqlalchemy as sa
from typing import Sequence, Union


# revision identifiers, used by Alembic.
revision: str = 'a1b2c3d4e5f6'
down_revision: Union[str, Sequence[str], None] = '8ad721966206'
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Add Stripe fields to users table
    op.add_column('users', sa.Column('stripe_customer_id', sa.String(), nullable=True))
    op.add_column('users', sa.Column('stripe_subscription_id', sa.String(), nullable=True))
    op.create_index(op.f('ix_users_stripe_customer_id'), 'users', ['stripe_customer_id'], unique=False)
    op.create_index(op.f('ix_users_stripe_subscription_id'), 'users', ['stripe_subscription_id'], unique=False)

    # Create processed_stripe_events table for webhook idempotency
    op.create_table('processed_stripe_events',
        sa.Column('event_id', sa.String(), nullable=False),
        sa.Column('processed_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.PrimaryKeyConstraint('event_id')
    )
    op.create_index(op.f('ix_processed_stripe_events_event_id'), 'processed_stripe_events', ['event_id'], unique=False)


def downgrade() -> None:
    op.drop_index(op.f('ix_processed_stripe_events_event_id'), table_name='processed_stripe_events')
    op.drop_table('processed_stripe_events')
    op.drop_index(op.f('ix_users_stripe_subscription_id'), table_name='users')
    op.drop_index(op.f('ix_users_stripe_customer_id'), table_name='users')
    op.drop_column('users', 'stripe_subscription_id')
    op.drop_column('users', 'stripe_customer_id')
