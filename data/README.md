# Metro Health Data Stores

This folder contains the persistence layers aligned with Assignment 3 decisions.

## Transactional Database (`metro_health.db`)
- SQLite database representing the managed SQL store described in the architecture blueprint.
- Tables managed via SQLAlchemy migrations (`backend/alembic`).
- Captures operational workflows (nurse calls, feedback submissions, audit events).

## Document Store (`user_profiles.json`)
- JSON document collection storing patient and staff preference payloads, notification settings, and consent metadata.
- Each document is keyed by the `user_id` primary key from the relational database.

## Seeds / Fixtures
- `seed_payloads/` (to be generated) will contain sample JSON used for initial data loading during demos/tests.
- `retention_policy.md` documents data governance considerations (object locking, archival windows).

> Sensitive fields (PHI/PII) are masked before logging and encrypted at rest when running in production-grade environments.

