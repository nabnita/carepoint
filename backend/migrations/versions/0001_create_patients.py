"""Create patients table.

Revision ID: 0001_create_patients
Revises:
Create Date: 2026-12-15
"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "0001_create_patients"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "patients",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("name", sa.String(length=120), nullable=False),
        sa.Column("age", sa.Integer(), nullable=False),
        sa.Column("gender", sa.String(length=20), nullable=False),
        sa.Column("ward", sa.String(length=50), nullable=False),
        sa.Column("department", sa.String(length=80), nullable=False),
        sa.Column("doctor", sa.String(length=120), nullable=False),
        sa.Column("admission_date", sa.Date(), nullable=False),
        sa.Column(
            "status", sa.String(length=20), nullable=False, server_default="ADMITTED"
        ),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column(
            "updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.PrimaryKeyConstraint("id", name="pk_patients"),
        sa.CheckConstraint("age >= 0 AND age <= 120", name="ck_patients_age_range"),
        sa.CheckConstraint(
            "status IN ('ADMITTED', 'DISCHARGED')", name="ck_patients_status"
        ),
        sa.CheckConstraint("length(trim(name)) > 0", name="ck_patients_name_not_empty"),
    )
    op.create_index("ix_patients_name", "patients", ["name"])
    op.create_index("ix_patients_ward", "patients", ["ward"])
    op.create_index("ix_patients_department", "patients", ["department"])
    op.create_index("ix_patients_doctor", "patients", ["doctor"])


def downgrade() -> None:
    op.drop_index("ix_patients_doctor", table_name="patients")
    op.drop_index("ix_patients_department", table_name="patients")
    op.drop_index("ix_patients_ward", table_name="patients")
    op.drop_index("ix_patients_name", table_name="patients")
    op.drop_table("patients")
