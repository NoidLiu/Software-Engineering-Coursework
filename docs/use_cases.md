# Use Case Coverage

## Respond to Nurse Call
- **Actor:** Patient -> Nurse
- **Flow:** Patient portal form posts to `POST /nurse-calls`; event logged; nurse dashboard lists active calls; acknowledges and resolves via API.
- **Data:** `nurse_calls` table, audit events, patient preferences for notification.
- **Validation:** `tests/test_use_cases.py::test_respond_to_nurse_call_flow`.

## Submit Feedback
- **Actor:** Patient -> Clinician
- **Flow:** Patient submits feedback form -> `POST /feedback`; sentiment auto-scored; clinician dashboard lists new items; mark reviewed via `POST /feedback/{id}/review`.
- **Data:** `feedback` table, audit events, sentiment summary metric.
- **Validation:** `tests/test_use_cases.py::test_submit_feedback_flow`.

## Schedule Clinician Appointment
- **Actor:** Patient -> Clinician
- **Flow:** Patient portal appointment form posts to `POST /appointments`; patient tracks upcoming visits via `/appointments/mine`; assigned clinician confirms/completes using `/appointments/assigned` and `PATCH /appointments/{id}`.
- **Data:** `appointments` table linked to `patients` + `users`, profile seed data for multiple clinicians.
- **Validation:** `tests/test_use_cases.py::test_patient_appointment_flow`.

