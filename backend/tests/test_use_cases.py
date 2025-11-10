from datetime import datetime, timedelta, timezone

import pytest


async def _login(client, username: str, password: str) -> str:
    response = await client.post(
        "/api/v1/auth/login",
        json={"username": username, "password": password},
    )
    assert response.status_code == 200
    return response.json()["access_token"]


@pytest.mark.asyncio
async def test_respond_to_nurse_call_flow(client):
    patient_token = await _login(client, "patient.alvarez", "PatientPortal!23")
    patient_headers = {"Authorization": f"Bearer {patient_token}"}

    patient_resp = await client.get("/api/v1/patients/me", headers=patient_headers)
    assert patient_resp.status_code == 200
    patient_id = patient_resp.json()["id"]

    create_resp = await client.post(
        "/api/v1/nurse-calls",
        headers=patient_headers,
        json={
            "patient_id": patient_id,
            "priority": "urgent",
            "category": "pain",
            "message": "Severe pain, need assistance.",
        },
    )
    assert create_resp.status_code == 200
    call_id = create_resp.json()["id"]
    assert create_resp.json()["status"] == "open"

    mine_resp = await client.get("/api/v1/nurse-calls/mine", headers=patient_headers)
    assert mine_resp.status_code == 200
    assert any(item["id"] == call_id for item in mine_resp.json())

    nurse_token = await _login(client, "nurse.johnson", "NurseCommand!23")
    nurse_headers = {"Authorization": f"Bearer {nurse_token}"}

    list_resp = await client.get("/api/v1/nurse-calls", headers=nurse_headers)
    assert list_resp.status_code == 200
    assert any(item["id"] == call_id for item in list_resp.json())

    ack_resp = await client.post(
        f"/api/v1/nurse-calls/{call_id}/acknowledge",
        headers=nurse_headers,
    )
    assert ack_resp.status_code == 200
    assert ack_resp.json()["status"] == "acknowledged"

    resolve_resp = await client.post(
        f"/api/v1/nurse-calls/{call_id}/resolve",
        headers=nurse_headers,
        json={"resolution_note": "Administered pain relief."},
    )
    assert resolve_resp.status_code == 200
    assert resolve_resp.json()["status"] == "resolved"


@pytest.mark.asyncio
async def test_submit_feedback_flow(client):
    patient_token = await _login(client, "patient.alvarez", "PatientPortal!23")
    patient_headers = {"Authorization": f"Bearer {patient_token}"}

    patient_resp = await client.get("/api/v1/patients/me", headers=patient_headers)
    patient_id = patient_resp.json()["id"]

    create_resp = await client.post(
        "/api/v1/feedback",
        headers=patient_headers,
        json={"patient_id": patient_id, "rating": 5, "comment": "Great care, thank you!"},
    )
    assert create_resp.status_code == 200
    feedback_id = create_resp.json()["id"]
    assert create_resp.json()["status"] == "new"

    clinician_token = await _login(client, "clinician.tan", "ClinicianInsight!23")
    clinician_headers = {"Authorization": f"Bearer {clinician_token}"}

    list_resp = await client.get("/api/v1/feedback", headers=clinician_headers)
    assert list_resp.status_code == 200
    assert any(item["id"] == feedback_id for item in list_resp.json())

    review_resp = await client.post(
        f"/api/v1/feedback/{feedback_id}/review",
        headers=clinician_headers,
        json={"status": "closed"},
    )
    assert review_resp.status_code == 200
    assert review_resp.json()["status"] == "closed"


@pytest.mark.asyncio
async def test_patient_appointment_flow(client):
    patient_token = await _login(client, "patient.alvarez", "PatientPortal!23")
    patient_headers = {"Authorization": f"Bearer {patient_token}"}

    clinician_resp = await client.get("/api/v1/users/clinicians", headers=patient_headers)
    assert clinician_resp.status_code == 200
    clinician_id = clinician_resp.json()[0]["id"]

    scheduled_for = (datetime.now(timezone.utc) + timedelta(days=1)).isoformat()
    create_resp = await client.post(
        "/api/v1/appointments",
        headers=patient_headers,
        json={"clinician_id": clinician_id, "scheduled_for": scheduled_for, "reason": "Follow up"},
    )
    assert create_resp.status_code == 201
    appointment_id = create_resp.json()["id"]
    assert create_resp.json()["status"] == "requested"

    mine_resp = await client.get("/api/v1/appointments/mine", headers=patient_headers)
    assert mine_resp.status_code == 200
    assert any(item["id"] == appointment_id for item in mine_resp.json())

    clinician_token = await _login(client, "clinician.tan", "ClinicianInsight!23")
    clinician_headers = {"Authorization": f"Bearer {clinician_token}"}

    assigned_resp = await client.get("/api/v1/appointments/assigned", headers=clinician_headers)
    assert assigned_resp.status_code == 200
    assert any(item["id"] == appointment_id for item in assigned_resp.json())

    update_resp = await client.patch(
        f"/api/v1/appointments/{appointment_id}",
        headers=clinician_headers,
        json={"status": "confirmed"},
    )
    assert update_resp.status_code == 200
    assert update_resp.json()["status"] == "confirmed"
