from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

from app.models.nurse_call import CallPriority, CallStatus


class NurseCallBase(BaseModel):
    id: int
    patient_id: int
    status: CallStatus
    priority: CallPriority
    category: str
    message: str
    created_at: datetime
    acknowledged_at: datetime | None
    resolved_at: datetime | None
    assigned_nurse_id: int | None
    escalation_target: str | None

    model_config = {"from_attributes": True}


class NurseCallCreate(BaseModel):
    patient_id: int
    priority: CallPriority = CallPriority.ROUTINE
    category: Literal["assistance", "medication", "pain", "safety", "other"] = "other"
    message: str = Field(..., max_length=1000)


class NurseCallUpdate(BaseModel):
    status: CallStatus | None = None
    assigned_nurse_id: int | None = None
    resolution_note: str | None = None


class NurseCallRead(NurseCallBase):
    patient_name: str | None = None


class NurseCallEscalate(BaseModel):
    target: str = Field(..., max_length=120)
