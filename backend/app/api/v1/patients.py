"""Patient CRUD endpoints."""

import uuid

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from app.core.constants import DEPARTMENTS, DOCTORS, WARDS
from app.database.session import get_db
from app.repositories import patient as repo
from app.schemas.patient import (
    PatientCreate,
    PatientListResponse,
    PatientRead,
    PatientUpdate,
)

router = APIRouter(prefix="/patients", tags=["patients"])


def _get_or_404(db: Session, patient_id: uuid.UUID):
    patient = repo.get_patient(db, patient_id)
    if patient is None:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient


@router.get("", response_model=PatientListResponse)
def list_patients(
    db: Session = Depends(get_db),
    search: str | None = Query(None, description="Search by patient name"),
    ward: str | None = Query(None),
    department: str | None = Query(None),
    doctor: str | None = Query(None),
    patient_status: str | None = Query(None, alias="status"),
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
):
    # Reject invalid filter values so results are never misleading.
    if ward and ward not in WARDS:
        raise HTTPException(status_code=422, detail="Invalid ward filter")
    if department and department not in DEPARTMENTS:
        raise HTTPException(status_code=422, detail="Invalid department filter")
    if doctor and doctor not in DOCTORS:
        raise HTTPException(status_code=422, detail="Invalid doctor filter")
    if patient_status and patient_status not in ("ADMITTED", "DISCHARGED"):
        raise HTTPException(status_code=422, detail="Invalid status filter")

    items, total = repo.list_patients(
        db,
        search=search,
        ward=ward,
        department=department,
        doctor=doctor,
        status=patient_status,
        page=page,
        page_size=page_size,
    )
    return PatientListResponse(items=items, total=total, page=page, page_size=page_size)


@router.post("", response_model=PatientRead, status_code=status.HTTP_201_CREATED)
def create_patient(payload: PatientCreate, db: Session = Depends(get_db)):
    return repo.create_patient(db, payload)


@router.get("/{patient_id}", response_model=PatientRead)
def get_patient(patient_id: uuid.UUID, db: Session = Depends(get_db)):
    return _get_or_404(db, patient_id)


@router.put("/{patient_id}", response_model=PatientRead)
def update_patient(
    patient_id: uuid.UUID, payload: PatientUpdate, db: Session = Depends(get_db)
):
    patient = _get_or_404(db, patient_id)
    return repo.update_patient(db, patient, payload)


@router.delete("/{patient_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_patient(patient_id: uuid.UUID, db: Session = Depends(get_db)):
    patient = _get_or_404(db, patient_id)
    repo.delete_patient(db, patient)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.patch("/{patient_id}/discharge", response_model=PatientRead)
def discharge_patient(patient_id: uuid.UUID, db: Session = Depends(get_db)):
    patient = _get_or_404(db, patient_id)
    if patient.status == "DISCHARGED":
        raise HTTPException(status_code=409, detail="Patient is already discharged")
    return repo.discharge_patient(db, patient)
