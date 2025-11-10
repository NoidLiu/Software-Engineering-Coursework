from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_db, require_roles
from app.models.user import RoleEnum, User
from app.schemas.feedback import FeedbackCreate, FeedbackRead, FeedbackReviewRequest
from app.services import feedback_service

router = APIRouter()


def to_schema(feedback) -> FeedbackRead:
    return FeedbackRead(
        id=feedback.id,
        patient_id=feedback.patient_id,
        rating=feedback.rating,
        comment=feedback.comment,
        sentiment_score=feedback.sentiment_score,
        status=feedback.status,
        created_at=feedback.created_at,
        reviewed_at=feedback.reviewed_at,
        reviews_by_id=feedback.reviews_by_id,
    )


@router.post("", response_model=FeedbackRead)
async def submit_feedback(
    payload: FeedbackCreate,
    session: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles(RoleEnum.PATIENT, RoleEnum.ADMIN)),
) -> FeedbackRead:
    feedback = await feedback_service.submit_feedback(
        session,
        patient_id=payload.patient_id,
        rating=payload.rating,
        comment=payload.comment,
        actor_id=current_user.id,
    )
    return to_schema(feedback)


@router.get("", response_model=list[FeedbackRead])
async def list_feedback(
    session: AsyncSession = Depends(get_db),
    statuses: list[str] = Query(default=["new", "in_review"]),
    _: User = Depends(require_roles(RoleEnum.CLINICIAN, RoleEnum.NURSE, RoleEnum.ADMIN)),
) -> list[FeedbackRead]:
    feedback_items = await feedback_service.list_feedback(session, statuses=statuses)
    return [to_schema(item) for item in feedback_items]


@router.post("/{feedback_id}/review", response_model=FeedbackRead)
async def review_feedback(
    feedback_id: int,
    payload: FeedbackReviewRequest,
    session: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles(RoleEnum.CLINICIAN, RoleEnum.ADMIN)),
) -> FeedbackRead:
    feedback = await feedback_service.mark_feedback_reviewed(
        session,
        feedback_id=feedback_id,
        reviewer_id=current_user.id,
        status=payload.status,
    )
    return to_schema(feedback)
