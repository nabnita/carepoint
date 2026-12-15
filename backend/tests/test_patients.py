"""Validation and functional tests for the CarePoint API."""

from datetime import date, timedelta

VALID_PAYLOAD = {
    "name": "Rahul Sharma",
    "age": 34,
    "gender": "Male",
    "ward": "General",
    "department": "Cardiology",
    "doctor": "Dr. A. Sharma",
    "admission_date": "2026-01-10",
    "status": "ADMITTED",
}


def _create(client, **overrides):
    payload = {**VALID_PAYLOAD, **overrides}
    return client.post("/api/v1/patients", json=payload)


# --------------------------------------------------------------------------- #
# Health / metadata
# --------------------------------------------------------------------------- #
def test_health(client):
    resp = client.get("/health")
    assert resp.status_code == 200
    assert resp.json()["status"] == "ok"


def test_metadata(client):
    resp = client.get("/api/v1/metadata")
    assert resp.status_code == 200
    body = resp.json()
    for key in ("genders", "wards", "departments", "doctors", "statuses"):
        assert isinstance(body[key], list) and body[key]


# --------------------------------------------------------------------------- #
# Create / read
# --------------------------------------------------------------------------- #
def test_create_valid_patient(client):
    resp = _create(client)
    assert resp.status_code == 201, resp.text
    data = resp.json()
    assert data["name"] == "Rahul Sharma"
    assert data["status"] == "ADMITTED"
    assert data["id"]


def test_created_patient_appears_in_list(client):
    created = _create(client).json()
    resp = client.get("/api/v1/patients")
    assert resp.status_code == 200
    body = resp.json()
    assert body["total"] == 1
    assert body["items"][0]["id"] == created["id"]


def test_get_single_patient(client):
    created = _create(client).json()
    resp = client.get(f"/api/v1/patients/{created['id']}")
    assert resp.status_code == 200
    assert resp.json()["id"] == created["id"]


def test_get_missing_patient_returns_404(client):
    missing = "11111111-1111-1111-1111-111111111111"
    resp = client.get(f"/api/v1/patients/{missing}")
    assert resp.status_code == 404


# --------------------------------------------------------------------------- #
# Validation (backend must reject independently)
# --------------------------------------------------------------------------- #
def test_missing_name_rejected(client):
    payload = {k: v for k, v in VALID_PAYLOAD.items() if k != "name"}
    resp = client.post("/api/v1/patients", json=payload)
    assert resp.status_code == 422


def test_empty_name_rejected(client):
    assert _create(client, name="   ").status_code == 422


def test_name_with_digits_rejected(client):
    assert _create(client, name="Rahul123").status_code == 422


def test_name_with_invalid_characters_rejected(client):
    assert _create(client, name="Rahul@Sharma").status_code == 422


def test_age_below_zero_rejected(client):
    assert _create(client, age=-1).status_code == 422


def test_age_above_120_rejected(client):
    assert _create(client, age=121).status_code == 422


def test_age_non_numeric_rejected(client):
    assert _create(client, age="abc").status_code == 422


def test_missing_gender_rejected(client):
    payload = {k: v for k, v in VALID_PAYLOAD.items() if k != "gender"}
    assert client.post("/api/v1/patients", json=payload).status_code == 422


def test_invalid_gender_rejected(client):
    assert _create(client, gender="Alien").status_code == 422


def test_invalid_ward_rejected(client):
    assert _create(client, ward="Nowhere").status_code == 422


def test_invalid_department_rejected(client):
    assert _create(client, department="Astrology").status_code == 422


def test_invalid_doctor_rejected(client):
    assert _create(client, doctor="Dr. Nobody").status_code == 422


def test_missing_admission_date_rejected(client):
    payload = {k: v for k, v in VALID_PAYLOAD.items() if k != "admission_date"}
    assert client.post("/api/v1/patients", json=payload).status_code == 422


def test_future_admission_date_rejected(client):
    future = (date.today() + timedelta(days=1)).isoformat()
    assert _create(client, admission_date=future).status_code == 422


def test_invalid_data_is_not_saved(client):
    _create(client, name="Bad123")
    body = client.get("/api/v1/patients").json()
    assert body["total"] == 0


# --------------------------------------------------------------------------- #
# Search & combined filters
# --------------------------------------------------------------------------- #
def test_search_by_name(client):
    _create(client, name="Rahul Sharma")
    _create(client, name="Priya Nair")
    body = client.get("/api/v1/patients", params={"search": "rahul"}).json()
    assert body["total"] == 1
    assert body["items"][0]["name"] == "Rahul Sharma"


def test_filter_by_ward(client):
    _create(client, ward="ICU")
    _create(client, ward="General")
    body = client.get("/api/v1/patients", params={"ward": "ICU"}).json()
    assert body["total"] == 1
    assert body["items"][0]["ward"] == "ICU"


def test_filter_by_department(client):
    _create(client, department="Neurology")
    _create(client, department="Cardiology")
    body = client.get("/api/v1/patients", params={"department": "Neurology"}).json()
    assert body["total"] == 1


def test_filter_by_doctor(client):
    _create(client, doctor="Dr. K. Verma")
    _create(client, doctor="Dr. A. Sharma")
    body = client.get("/api/v1/patients", params={"doctor": "Dr. K. Verma"}).json()
    assert body["total"] == 1


def test_combined_filters_and_search(client):
    _create(
        client,
        name="Amit Patel",
        ward="ICU",
        department="Cardiology",
        doctor="Dr. A. Sharma",
    )
    _create(
        client,
        name="Amit Kumar",
        ward="General",
        department="Cardiology",
        doctor="Dr. A. Sharma",
    )
    _create(
        client,
        name="Amit Verma",
        ward="ICU",
        department="Neurology",
        doctor="Dr. A. Sharma",
    )
    body = client.get(
        "/api/v1/patients",
        params={
            "search": "amit",
            "ward": "ICU",
            "department": "Cardiology",
            "doctor": "Dr. A. Sharma",
        },
    ).json()
    assert body["total"] == 1
    assert body["items"][0]["name"] == "Amit Patel"


def test_invalid_filter_value_rejected(client):
    resp = client.get("/api/v1/patients", params={"ward": "Nowhere"})
    assert resp.status_code == 422


# --------------------------------------------------------------------------- #
# Update / discharge / delete
# --------------------------------------------------------------------------- #
def test_update_patient(client):
    created = _create(client).json()
    payload = {**VALID_PAYLOAD, "age": 35, "ward": "ICU"}
    resp = client.put(f"/api/v1/patients/{created['id']}", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["age"] == 35
    assert data["ward"] == "ICU"


def test_update_invalid_data_rejected(client):
    created = _create(client).json()
    payload = {**VALID_PAYLOAD, "age": 500}
    resp = client.put(f"/api/v1/patients/{created['id']}", json=payload)
    assert resp.status_code == 422


def test_discharge_patient(client):
    created = _create(client).json()
    resp = client.patch(f"/api/v1/patients/{created['id']}/discharge")
    assert resp.status_code == 200
    assert resp.json()["status"] == "DISCHARGED"


def test_discharge_twice_returns_409(client):
    created = _create(client).json()
    client.patch(f"/api/v1/patients/{created['id']}/discharge")
    resp = client.patch(f"/api/v1/patients/{created['id']}/discharge")
    assert resp.status_code == 409


def test_discharge_persists(client):
    created = _create(client).json()
    client.patch(f"/api/v1/patients/{created['id']}/discharge")
    resp = client.get(f"/api/v1/patients/{created['id']}")
    assert resp.json()["status"] == "DISCHARGED"


def test_delete_patient(client):
    created = _create(client).json()
    resp = client.delete(f"/api/v1/patients/{created['id']}")
    assert resp.status_code == 204
    assert client.get(f"/api/v1/patients/{created['id']}").status_code == 404


def test_delete_missing_patient_returns_404(client):
    missing = "11111111-1111-1111-1111-111111111111"
    assert client.delete(f"/api/v1/patients/{missing}").status_code == 404
