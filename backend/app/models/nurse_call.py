from datetime import datetime
from enum import Enum

from sqlalchemy import DateTime, Enum as SQLEnum, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class CallStatus(str, Enum):
    OPEN = "open"
    ACKNOWLEDGED = "acknowledged"
    ESCALATED = "escalated"
    RESOLVED = "resolved"


class CallPriority(str, Enum):
    ROUTINE = "routine"
    URGENT = "urgent"
    EMERGENT = "emergent"


class NurseCall(Base):
    __tablename__ = "nurse_calls"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    patient_id: Mapped[int] = mapped_column(ForeignKey("patients.id"), index=True)
    assigned_nurse_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)
    status: Mapped[CallStatus] = mapped_column(SQLEnum(CallStatus), default=CallStatus.OPEN, index=True)
    priority: Mapped[CallPriority] = mapped_column(SQLEnum(CallPriority), default=CallPriority.ROUTINE)
    category: Mapped[str] = mapped_column(String(64))
    message: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    acknowledged_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    resolved_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    escalation_target: Mapped[str | None] = mapped_column(String(64))

    patient = relationship("Patient", back_populates="nurse_calls")
    assigned_nurse = relationship("User", back_populates="nurse_calls", foreign_keys=[assigned_nurse_id])
    audit_events = relationship("AuditEvent", back_populates="nurse_call")

