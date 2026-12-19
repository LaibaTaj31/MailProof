"""Create operation logs table.

Revision ID: 5627578e1763
Revises:
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "5627578e1763"
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:

    op.create_table(
        "operation_logs",

        sa.Column("id", sa.Integer(), nullable=False),

        sa.Column(
            "operation", sa.String(50), nullable=False
        ),

        sa.Column(
            "message_hash", sa.String(64), nullable=False
        ),

        sa.Column(
            "result", sa.String(50), nullable=False
        ),

        sa.Column(
            "algorithm", sa.String(100), nullable=False
        ),

        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=True
        ),

        sa.PrimaryKeyConstraint("id")
    )

    op.create_index(
        "ix_operation_logs_id",
        "operation_logs",
        ["id"],
        unique=False
    )


def downgrade() -> None:

    op.drop_index(
        "ix_operation_logs_id",
        table_name="operation_logs"
    )

    op.drop_table("operation_logs")