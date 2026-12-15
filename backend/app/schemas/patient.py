"""Pydantic v2 schemas for patient input/output and independent validation."""

import re
import uuid
from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.core.constants import DEPARTMENTS, DOCTORS, GENDERS, WARDS

# Letters-only names: groups of alphabetic letters separated by a single
# space, period, apostrophe or hyphen (e.g. "Rahul Sharma", "O'Brien").
NAME_PATTERN = re.compile(r"^[A-Za-z]+(?:[ .'-][A-Za-z]+)*$")


def _validate_name(value: str) -> str:
    if value is None:
        raise ValueError("Name is required")
    value = value.strip()
    if not value:
        raise ValueError("Name is required")
    if not NAME_PATTERN.fullmatch(value):
        raise ValueError(
            "Name must contain letters only (no digits or special characters)"
        )
    if len(value) > 120:
        raise ValueError("Name must be at most 120 characters")
    return value


def _validate_age(value: int) -> int:
    if value is None:
        raise ValueError("Age is required")
    # bool is a subclass of int; reject True/False explicitly.
    if isinstance(value, bool):
        raise ValueError("Age must be a number")
    if value < 0 or value > 120:
        raise ValueError("Age must be between 0 and 120")
    return value


def _validate_admission_date(value: date) -> date:
    if value is None:
        raise ValueError("Admission date is required")
    if value > date.today():
        raise ValueError("Admission date cannot be in the future")
    return value


def _validate_option(value: str, allowed: list[str], field_label: str) -> str:
    if value is None or not str(value).strip():
        raise ValueError(f"{field_label} is required")
    if value not in allowed:
        raise ValueError(f"{field_label} must be one of: {', '.join(allowed)}")
    return value


class PatientBase(BaseModel):
    name: str
    age: int = Field(ge=0, le=120)
    gender: str
    ward: str
    department: str
    doctor: str
    admission_date: date
    status: Literal["ADMITTED", "DISCHARGED"] = "ADMITTED"

    @field_validator("name", mode="before")
    @classmethod
    def validate_name(cls, v: str) -> str:
        return _validate_name(v)

    @field_validator("age", mode="before")
    @classmethod
    def validate_age(cls, v: int) -> int:
        # Reject non-numeric strings explicitly so we return a clear message.
        if isinstance(v, str) and not v.strip().lstrip("-").isdigit():
            raise ValueError("Age must be a number")
        return _validate_age(v)

    @field_validator("admission_date")
    @classmethod
    def validate_admission_date(cls, v: date) -> date:
        return _validate_admission_date(v)

    @field_validator("gender", mode="before")
    @classmethod
    def validate_gender(cls, v: str) -> str:
        return _validate_option(v, GENDERS, "Gender")

    @field_validator("ward", mode="before")
    @classmethod
    def validate_ward(cls, v: str) -> str:
        return _validate_option(v, WARDS, "Ward")

    @field_validator("department", mode="before")
    @classmethod
    def validate_department(cls, v: str) -> str:
        return _validate_option(v, DEPARTMENTS, "Department")

    @field_validator("doctor", mode="before")
    @classmethod
    def validate_doctor(cls, v: str) -> str:
        return _validate_option(v, DOCTORS, "Doctor")

    @field_validator("status", mode="before")
    @classmethod
    def validate_status(cls, v: str) -> str:
        if v is None or not str(v).strip():
            return "ADMITTED"
        return v


class PatientCreate(PatientBase):
    pass


class PatientUpdate(PatientBase):
    pass


class PatientRead(PatientBase):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    created_at: datetime
    updated_at: datetime


class PatientListResponse(BaseModel):
    items: list[PatientRead]
    total: int
    page: int
    page_size: int
