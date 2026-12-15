"""Endpoint exposing the selectable field options."""

from fastapi import APIRouter

from app.core.constants import DEPARTMENTS, DOCTORS, GENDERS, STATUSES, WARDS

router = APIRouter(prefix="/metadata", tags=["metadata"])


@router.get("")
def get_metadata():
    return {
        "genders": GENDERS,
        "wards": WARDS,
        "departments": DEPARTMENTS,
        "doctors": DOCTORS,
        "statuses": STATUSES,
    }
