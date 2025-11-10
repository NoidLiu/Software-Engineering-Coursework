from datetime import datetime

from pydantic import BaseModel, Field


class FeedbackCreate(BaseModel):
    patient_id: int
    rating: int = Field(ge=1, le=5)
    comment: str = Field(..., max_length=2000)


class FeedbackRead(BaseModel):
    id: int
    patient_id: int
    rating: int
    comment: str
    sentiment_score: float
    status: str
    created_at: datetime
    reviewed_at: datetime | None
    reviews_by_id: int | None

    model_config = {"from_attributes": True}


class FeedbackReviewRequest(BaseModel):
    status: str = Field(default="closed", max_length=32)
