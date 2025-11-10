from typing import Any

from pydantic import BaseModel, Field


class ProfileUpdateRequest(BaseModel):
    preferences: dict[str, Any] = Field(default_factory=dict)
    notification_channels: list[str] = Field(default_factory=list)
    consent: dict[str, Any] = Field(default_factory=dict)


class ProfileRead(ProfileUpdateRequest):
    user_id: int

