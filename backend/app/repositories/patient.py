"""Data-access layer for patients."""

import uuid

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.patient import Patient
from app.schemas.patient import PatientCreate, PatientUpdate


def list_patients(
    db: Session,
    *,
    search: str | None = None,
    ward: str | None = None,
    department: str | None = None,
    doctor: str | None = None,
    status: str | None = None,
    page: int = 1,
    page_size: int = 50,
) -> tuple[list[Patient], int]:
    stmt = select(Patient)
    count_stmt = select(func.count(Patient.id))

    conditions = []
    if search:
        conditions.append(Patient.name.ilike(f"%{search.strip()}%"))
    if ward:
        conditions.append(Patient.ward == ward)
    if department:
        conditions.append(Patient.department == department)
    if doctor:
        conditions.append(Patient.doctor == doctor)
    if status:
        conditions.append(Patient.status == status)

    for cond in conditions:
        stmt = stmt.where(cond)
        count_stmt = count_stmt.where(cond)

    total = db.scalar(count_stmt) or 0
    stmt = (
        stmt.order_by(Patient.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    items = list(db.scalars(stmt).all())
    return items, total


def get_patient(db: Session, patient_id: uuid.UUID) -> Patient | None:
    return db.get(Patient, patient_id)


def create_patient(db: Session, data: PatientCreate) -> Patient:
    patient = Patient(**data.model_dump())
    db.add(patient)
    db.commit()
    db.refresh(patient)
    return patient


def update_patient(db: Session, patient: Patient, data: PatientUpdate) -> Patient:
    for field, value in data.model_dump().items():
        setattr(patient, field, value)
    db.commit()
    db.refresh(patient)
    return patient


def discharge_patient(db: Session, patient: Patient) -> Patient:
    patient.status = "DISCHARGED"
    db.commit()
    db.refresh(patient)
    return patient


def delete_patient(db: Session, patient: Patient) -> None:
    db.delete(patient)
    db.commit()
