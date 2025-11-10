from datetime import datetime

from pydantic import BaseModel


class PatientBase(BaseModel):
    id: int
    mrn: str
    preferred_name: str
    room_number: str
    risk_level: str
    admitted_at: datetime

    model_config = {"from_attributes": True}


class PatientRead(PatientBase):
    pass

