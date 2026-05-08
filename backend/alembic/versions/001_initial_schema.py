"""Initial schema — employees table

Revision ID: 001
Revises:
Create Date: 2025-01-01 00:00:00.000000
"""
from __future__ import annotations
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = "001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "employees",
        sa.Column("id", sa.String(), nullable=False),
        sa.Column("employee_id", sa.String(), nullable=False),
        sa.Column("first_name", sa.String(100), nullable=False),
        sa.Column("last_name", sa.String(100), nullable=False),
        sa.Column("email", sa.String(255), nullable=False),
        sa.Column("job_title", sa.String(200), nullable=False),
        sa.Column("department", sa.String(100), nullable=False),
        sa.Column("country", sa.String(100), nullable=False),
        sa.Column("salary", sa.Float(), nullable=False),
        sa.Column("currency", sa.String(3), nullable=False),
        sa.Column("employment_type", sa.String(20), nullable=False),
        sa.Column("hire_date", sa.String(10), nullable=False),
        sa.Column("status", sa.String(20), nullable=False),
        sa.Column("created_at", sa.String(30), nullable=False),
        sa.Column("updated_at", sa.String(30), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("employee_id"),
        sa.UniqueConstraint("email"),
    )
    op.create_index("idx_employees_country", "employees", ["country"])
    op.create_index("idx_employees_job_title", "employees", ["job_title"])
    op.create_index("idx_employees_department", "employees", ["department"])
    op.create_index("idx_employees_status", "employees", ["status"])
    op.create_index("idx_employees_salary", "employees", ["salary"])


def downgrade() -> None:
    op.drop_index("idx_employees_salary", "employees")
    op.drop_index("idx_employees_status", "employees")
    op.drop_index("idx_employees_department", "employees")
    op.drop_index("idx_employees_job_title", "employees")
    op.drop_index("idx_employees_country", "employees")
    op.drop_table("employees")
