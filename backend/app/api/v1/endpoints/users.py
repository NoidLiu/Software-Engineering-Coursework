from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_db, require_roles
from app.models.user import RoleEnum, User
from app.schemas.user import UserRead, UserUpdate
from app.services import user_service

router = APIRouter()


@router.get("/", response_model=List[UserRead])
async def list_users(
    _: User = Depends(require_roles(RoleEnum.ADMIN)),
    session: AsyncSession = Depends(get_db),
) -> List[UserRead]:
    users = await user_service.list_users(session)
    return [UserRead.model_validate(user) for user in users]


@router.patch("/{user_id}", response_model=UserRead)
async def update_user(
    user_id: int,
    payload: UserUpdate,
    _: User = Depends(require_roles(RoleEnum.ADMIN)),
    session: AsyncSession = Depends(get_db),
) -> UserRead:
    user = await user_service.get_user_by_id(session, user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    updates = payload.model_dump(exclude_unset=True)
    updated = await user_service.update_user(session, user, **updates)
    return UserRead.model_validate(updated)


@router.get("/clinicians", response_model=List[UserRead])
async def list_clinicians(
    _: User = Depends(require_roles(RoleEnum.PATIENT, RoleEnum.NURSE, RoleEnum.CLINICIAN, RoleEnum.ADMIN)),
    session: AsyncSession = Depends(get_db),
) -> List[UserRead]:
    clinicians = await user_service.list_users_by_role(session, RoleEnum.CLINICIAN)
    return [UserRead.model_validate(user) for user in clinicians]
