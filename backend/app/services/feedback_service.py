from __future__ import annotations

from datetime import datetime, timezone
from typing import Sequence

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ResourceNotFoundError
from app.core.events import event_bus
from app.models.feedback import Feedback
from app.services import audit_service, patient_service

POSITIVE_WORDS = {"great", "excellent", "thank", "good", "amazing", "kind"}
NEGATIVE_WORDS = {"bad", "slow", "pain", "rude", "terrible", "late", "unsafe"}


def _calculate_sentiment(text: str) -> float:
    tokens = {word.strip(".,!?:;").lower() for word in text.split()}
    score = 0
    score += sum(1 for token in tokens if token in POSITIVE_WORDS)
    score -= sum(1 for token in tokens if token in NEGATIVE_WORDS)
    if not tokens:
        return 0.0
    return max(min(score / len(tokens), 1), -1)


async def submit_feedback(
    session: AsyncSession,
    *,
    patient_id: int,
    rating: int,
    comment: str,
    actor_id: int,
) -> Feedback:
    patient = await patient_service.get_patient(session, patient_id)
    if not patient:
        raise ResourceNotFoundError(f"Patient {patient_id} not found")

    feedback = Feedback(
        patient_id=patient_id,
        rating=rating,
        comment=comment,
        sentiment_score=_calculate_sentiment(comment),
        status="new",
        created_at=datetime.now(timezone.utc),
    )
    session.add(feedback)
    await session.commit()
    await session.refresh(feedback)

    await audit_service.record_event(
        session,
        event_type="feedback.submitted",
        actor_id=actor_id,
        feedback_id=feedback.id,
        payload={"rating": rating},
    )
    await event_bus.publish(
        "feedback.submitted",
        {
            "feedback_id": feedback.id,
            "patient_id": patient_id,
            "rating": rating,
            "sentiment": feedback.sentiment_score,
        },
    )
    return feedback


async def list_feedback(
    session: AsyncSession,
    *,
    statuses: Sequence[str] | None = None,
    limit: int = 50,
) -> list[Feedback]:
    query = select(Feedback).order_by(Feedback.created_at.desc())
    if statuses:
        query = query.where(Feedback.status.in_(statuses))
    result = await session.execute(query.limit(limit))
    return list(result.scalars().all())


async def mark_feedback_reviewed(
    session: AsyncSession,
    *,
    feedback_id: int,
    reviewer_id: int,
    status: str = "closed",
) -> Feedback:
    result = await session.execute(select(Feedback).where(Feedback.id == feedback_id))
    feedback = result.scalar_one_or_none()
    if not feedback:
        raise ResourceNotFoundError(f"Feedback {feedback_id} not found")

    feedback.status = status
    feedback.reviews_by_id = reviewer_id
    feedback.reviewed_at = datetime.now(timezone.utc)
    await session.commit()
    await session.refresh(feedback)

    await audit_service.record_event(
        session,
        event_type="feedback.reviewed",
        actor_id=reviewer_id,
        feedback_id=feedback_id,
        payload={"status": status},
    )
    await event_bus.publish(
        "feedback.reviewed",
        {
            "feedback_id": feedback.id,
            "status": status,
            "reviewed_at": feedback.reviewed_at.isoformat() if feedback.reviewed_at else None,
        },
    )
    return feedback

