# Metro Health Assignment 4 Solution Blueprint

## Alignment With Assignment 1-3
- **Guiding Objectives** – Honor the modernization charter (Assignment 1) by delivering HIPAA-ready workflows, 99.95% availability targets, and stakeholder-specific experiences (patient, nurse, clinician).
- **Architecture Styles** – Implement layered experiences, microservices, and event-driven patterns defined in Assignment 3:
  - Experience tier: dedicated patient, nurse, and clinician clients.
  - Application tier: FastAPI service exposing modular microservice-style routers.
  - Integration tier: API gateway façade with role-aware authentication/authorization, secure logging, and background events.
  - Data tier: Transactional SQLite (SQL) for operational records, JSON document store for profiles/preferences, Redis-compatible abstraction (in-memory cache) to demonstrate session handling.
- **Use Case Coverage (Assignment 2)** – Prioritize “Respond to Nurse Call” and “Submit Feedback,” with extensibility hooks for vitals monitoring and CDS.

## High-Level Components
| Layer                    | Component                                   | Responsibilities |
|--------------------------|----------------------------------------------|------------------|
| Experience               | React web clients (`frontend/metro-health-ui`) | Patient portal, nurse command center, clinician insights. |
| Application (Services)   | FastAPI app (`backend/app/main.py`)          | REST APIs, auth, validation, orchestration, async tasks. |
| Integration & Events     | Background task dispatcher (`app/core/events.py`) | Alert fan-out, audit trail, simulated streaming feeds. |
| Data & Observability     | SQLite, JSON store, structured logging       | Persistent records, secure user preferences, audit trails. |

## Cross-Cutting Concerns
- **Security** – JWT auth with PBKDF2 hashed credentials, role-based authorization, PII redaction in logs, environment-based secrets.
- **Logging & Monitoring** – Structured logging (JSON), request correlation IDs, audit log writer, health check endpoints.
- **Error Handling** – Global exception handlers, domain-specific error classes, graceful fallbacks, 4xx/5xx mapping.
- **Scalability** – Stateless service design, dependency-injected repositories, background task queue abstractions, caching layer.
- **Performance** – Async DB access where possible, query batching, client-side caching for reference data.
- **Data Privacy & Compliance** – Field-level encryption utilities, consent-tracking metadata, explicit PHI masking in logs, data retention hooks.

## Data Model Plan
### Transactional SQL (SQLite: `data/metro_health.db`)
Tables:
- `users` – staff & patient accounts (id, role, hashed_password, last_login, is_active).
- `patients` – demographic snapshot to support lookups (id, mrn, preferred_name, room, risk_level).
- `nurse_calls` – patient-initiated help requests with lifecycle fields (status, priority, timestamps, acknowledgement metadata).
- `feedback` – submitted experience feedback with sentiment score, routing status.
- `audit_events` – immutable trail for compliance, referencing entity type/id.

### Document Store (JSON: `data/user_profiles.json`)
Documents keyed by user id capturing:
- Portal layout preferences, notification channels, consent flags, quick actions, device bindings.

### Streaming/Cache Simulation
- In-memory event queue to mimic Kafka/Event Hub topics for alert broadcasting.
- Configurable TTL cache for session tokens and nurse assignments (extensible to Redis).

## Target Use Cases (Depth Implementation)
1. **Respond to Nurse Call**
   - Patient triggers a call via patient portal.
   - Backend persists request, emits alert event.
   - Nurse center dashboard receives updates via polling/websocket simulation, acknowledges or escalates.
2. **Submit Feedback**
   - Patient submits qualitative/quantitative feedback.
   - Backend validates, runs automated sentiment scoring, stores transactionally, updates clinician dashboard queue.

## Deliverables Overview
- `backend/` – runnable FastAPI service with config-driven settings, tests, seed scripts.
- `frontend/metro-health-ui/` – React + Vite app with role-based views.
- `data/` – seed database, JSON profiles, retention policy notes.
- `docs/` – prompts log, runbook, architecture alignment matrix, testing notes, demo script.

