from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class Patient(Base):
    __tablename__ = "patients"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), unique=True)
    mrn: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    preferred_name: Mapped[str] = mapped_column(String(120))
    room_number: Mapped[str] = mapped_column(String(32))
    risk_level: Mapped[str] = mapped_column(String(32), default="standard")
    admitted_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))

    user = relationship("User", back_populates="patient_profile")
    nurse_calls = relationship("NurseCall", back_populates="patient")
    feedback_entries = relationship("Feedback", back_populates="patient")
    appointments = relationship("Appointment", back_populates="patient")
