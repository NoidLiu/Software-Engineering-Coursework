from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, JSON, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class AuditEvent(Base):
    __tablename__ = "audit_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    event_type: Mapped[str] = mapped_column(String(64), index=True)
    actor_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)
    nurse_call_id: Mapped[int | None] = mapped_column(ForeignKey("nurse_calls.id"))
    feedback_id: Mapped[int | None] = mapped_column(ForeignKey("feedback.id"))
    payload: Mapped[dict] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))

    nurse_call = relationship("NurseCall", back_populates="audit_events")
    feedback = relationship("Feedback", back_populates="audit_events")

