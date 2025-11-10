from datetime import datetime

from pydantic import BaseModel, Field

from app.models.appointment import AppointmentStatus


class AppointmentRead(BaseModel):
    id: int
    patient_id: int
    clinician_id: int
    clinician_name: str | None = None
    patient_name: str | None = None
    scheduled_for: datetime
    reason: str
    status: AppointmentStatus
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class AppointmentCreate(BaseModel):
    clinician_id: int
    scheduled_for: datetime
    reason: str = Field(..., max_length=500)
    patient_id: int | None = None


class AppointmentStatusUpdate(BaseModel):
    status: AppointmentStatus
