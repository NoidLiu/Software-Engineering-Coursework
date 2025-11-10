from datetime import datetime

from pydantic import BaseModel

from typing import Optional

from pydantic import BaseModel, Field

from app.models.user import RoleEnum


class UserBase(BaseModel):
    id: int
    username: str
    display_name: str
    role: RoleEnum
    is_active: bool
    last_login_at: datetime | None

    model_config = {"from_attributes": True}


class UserCreate(BaseModel):
    username: str
    password: str
    display_name: str
    role: RoleEnum


class UserRead(UserBase):
    ...


class UserUpdate(BaseModel):
    display_name: Optional[str] = None
    role: Optional[RoleEnum] = None
    is_active: Optional[bool] = None
    password: Optional[str] = Field(default=None, min_length=6)

    model_config = {"extra": "forbid"}
