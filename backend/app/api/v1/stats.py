"""Aggregate counts for the dashboard summary cards."""

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.patient import Patient

router = APIRouter(prefix="/stats", tags=["stats"])


@router.get("")
def get_stats(db: Session = Depends(get_db)):
    total = db.scalar(select(func.count(Patient.id))) or 0
    admitted = (
        db.scalar(
            select(func.count(Patient.id)).where(Patient.status == "ADMITTED")
        )
        or 0
    )
    discharged = (
        db.scalar(
            select(func.count(Patient.id)).where(Patient.status == "DISCHARGED")
        )
        or 0
    )
    return {"total": total, "admitted": admitted, "discharged": discharged}
