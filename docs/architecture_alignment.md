# Architecture Alignment Matrix

| Assignment 3 Pillar | Implementation Evidence |
| --- | --- |
| **Layered Experience Platform** | React/Vite front-end with role-scoped routes (patient portal, nurse center, clinician insights) hitting FastAPI API gateway. |
| **Domain Microservices** | FastAPI routers segmented by capability (`nurse_calls`, `feedback`, `profiles`, `patients`) with service layer abstractions. |
| **Event-Driven Fabric** | `app/core/events.py` publishes nurse call and feedback events for downstream consumers; logged in structured output for monitoring. |
| **Security & Compliance** | JWT auth, role-based guards via `require_roles`, hashed credentials (PBKDF2), audit events table, PHI masking and profile store separated from transactional DB. |
| **Data Architecture** | SQLite operational store for nurse calls/feedback/users, JSON document store for user preferences, in-memory cache abstraction to mimic Redis. |
| **Cross-Cutting Concerns** | Structured logging (`structlog`), global exception handlers, request correlation IDs, configurable CORS, seed data for Provisioning, background event bus. |
| **Use Cases Covered** | `tests/test_use_cases.py` validates “Respond to Nurse Call” and “Submit Feedback”; UI flows mirror same. |
| **Cloud Readiness** | Async DB access, environment-driven settings, stateless service design, optional Redis endpoint hooks, and container friendly configuration. |

