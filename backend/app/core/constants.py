"""Predefined selectable field options for CarePoint.

These lists are the single source of truth for both backend validation
and the frontend metadata endpoint. Edit them here to change the options.
"""

GENDERS: list[str] = ["Male", "Female", "Other"]

WARDS: list[str] = [
    "General",
    "ICU",
    "Emergency",
    "Pediatrics",
    "Maternity",
    "Surgical",
    "Cardiac",
    "Oncology",
]

DEPARTMENTS: list[str] = [
    "General Medicine",
    "Cardiology",
    "Orthopedics",
    "Neurology",
    "Pediatrics",
    "Oncology",
    "Surgery",
    "Emergency Medicine",
    "Gynecology",
]

DOCTORS: list[str] = [
    "Dr. A. Sharma",
    "Dr. R. Mehta",
    "Dr. S. Iyer",
    "Dr. P. Nair",
    "Dr. K. Verma",
    "Dr. M. Kapoor",
    "Dr. N. Reddy",
    "Dr. T. Bose",
]

STATUSES: list[str] = ["ADMITTED", "DISCHARGED"]
