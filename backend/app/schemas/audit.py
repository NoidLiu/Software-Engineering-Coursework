from datetime import datetime

from pydantic import BaseModel


class AuditEventRead(BaseModel):
    id: int
    event_type: str
    actor_id: int | None
    nurse_call_id: int | None
    feedback_id: int | None
    payload: dict
    created_at: datetime

    model_config = {"from_attributes": True}

