# Runbook

## Prerequisites
- Python 3.12+
- Node.js 18+
- SQLite (bundled)

## Backend API
1. `cd backend`
2. `python -m venv .venv && .\.venv\Scripts\activate`
3. `pip install -r requirements.txt`
4. `uvicorn app.main:app --reload`

The service auto-seeds SQLite (`data/metro_health.db`) and JSON profiles on startup. Environment variables can override defaults via `.env`.

## Frontend Experience
1. `cd frontend/metro-health-ui`
2. `npm install`
3. `cp .env.example .env` and adjust `VITE_API_URL` if proxying
4. `npm run dev`

Navigate to `http://localhost:5173`.

## Demo Credentials
| Role | Username | Password |
| --- | --- | --- |
| Patient | `patient.alvarez` | `PatientPortal!23` |
| Nurse | `nurse.johnson` | `NurseCommand!23` |
| Clinician | `clinician.tan` | `ClinicianInsight!23` |
| Admin | `admin` | `ChangeMe!123` |

## Key Endpoints
- `POST /api/v1/auth/login`
- `GET /api/v1/patients/me`
- `POST /api/v1/nurse-calls`
- `POST /api/v1/nurse-calls/{id}/acknowledge`
- `POST /api/v1/feedback`
- `POST /api/v1/feedback/{id}/review`

## Observability
- Structured logs (JSON) on stdout include request ID and event bus events.
- Audit trail stored in `audit_events` table.

## Shutdown
Stop both servers and deactivate the virtual environment. SQLite file persists across runs for demo continuity.
