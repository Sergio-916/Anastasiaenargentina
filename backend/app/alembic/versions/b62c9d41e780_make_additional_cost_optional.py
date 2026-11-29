"""Make tour additional cost optional.

Revision ID: b62c9d41e780
Revises: 20260714renameusers
"""

from alembic import op
import sqlalchemy as sa

revision = "b62c9d41e780"
down_revision = "20260714renameusers"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.alter_column(
        "tours", "additional_cost", existing_type=sa.String(length=50), nullable=True
    )


def downgrade() -> None:
    # Preserve tours without additional expenses when restoring NOT NULL.
    op.execute(
        "UPDATE tours SET additional_cost = '' WHERE additional_cost IS NULL"
    )
    op.alter_column(
        "tours", "additional_cost", existing_type=sa.String(length=50), nullable=False
    )
