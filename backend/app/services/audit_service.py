from datetime import datetime, timezone

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.audit import AuditEvent


async def record_event(
    session: AsyncSession,
    *,
    event_type: str,
    actor_id: int | None,
    nurse_call_id: int | None = None,
    feedback_id: int | None = None,
    payload: dict | None = None,
) -> AuditEvent:
    event = AuditEvent(
        event_type=event_type,
        actor_id=actor_id,
        nurse_call_id=nurse_call_id,
        feedback_id=feedback_id,
        payload=payload or {},
        created_at=datetime.now(timezone.utc),
    )
    session.add(event)
    await session.commit()
    await session.refresh(event)
    return event

