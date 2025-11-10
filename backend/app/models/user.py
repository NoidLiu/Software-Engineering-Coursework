from enum import Enum
from datetime import datetime

from sqlalchemy import Boolean, DateTime, Enum as SQLEnum, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class RoleEnum(str, Enum):
    PATIENT = "patient"
    NURSE = "nurse"
    CLINICIAN = "clinician"
    ADMIN = "admin"


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    username: Mapped[str] = mapped_column(String(150), unique=True, index=True)
    display_name: Mapped[str] = mapped_column(String(150))
    role: Mapped[RoleEnum] = mapped_column(SQLEnum(RoleEnum), index=True)
    hashed_password: Mapped[str] = mapped_column(String(255))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    last_login_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    patient_profile = relationship("Patient", back_populates="user", uselist=False)
    nurse_calls = relationship("NurseCall", back_populates="assigned_nurse", foreign_keys="NurseCall.assigned_nurse_id")
    feedback_received = relationship("Feedback", back_populates="reviews_by")
    clinician_appointments = relationship("Appointment", back_populates="clinician", foreign_keys="Appointment.clinician_id")
