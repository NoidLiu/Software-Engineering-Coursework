# Testing Summary

## Automated
- `python -m pytest` (backend/tests) – covers nurse call lifecycle and feedback review. Both tests pass under pytest-asyncio with live FastAPI instance.

```
======================= 2 passed, 10 warnings in 2.70s ========================
```

## Manual UI Verification
1. Patient login, submit urgent nurse call, confirm toast + status tile update.
2. Nurse login, acknowledge and resolve patient call, observe queue decrement.
3. Clinician login, review patient feedback, mark as closed, confirm removal.
4. Profile updates persisted across refresh via `/profiles/me`.

## Observability Checks
- Confirmed structured logs contain `request_id`, actor role, and event bus topics.
- Verified `audit_events` table entries for call created/acknowledged/resolved.

