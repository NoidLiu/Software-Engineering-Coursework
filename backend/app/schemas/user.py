from datetime import datetime

from pydantic import BaseModel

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

