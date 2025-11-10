from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_user, require_roles
from app.models.user import RoleEnum, User
from app.schemas.profile import ProfileRead, ProfileUpdateRequest
from app.services import profile_service

router = APIRouter()


@router.get("/me", response_model=ProfileRead)
async def read_my_profile(current_user: User = Depends(get_current_user)) -> ProfileRead:
    profile = await profile_service.get_profile(current_user.id)
    return ProfileRead(**profile.model_dump())


@router.put("/me", response_model=ProfileRead)
async def update_my_profile(
    payload: ProfileUpdateRequest,
    current_user: User = Depends(get_current_user),
) -> ProfileRead:
    profile = await profile_service.upsert_profile(current_user.id, payload.model_dump())
    return ProfileRead(**profile.model_dump())


@router.get("/{user_id}", response_model=ProfileRead)
async def read_profile(
    user_id: int,
    _: User = Depends(require_roles(RoleEnum.ADMIN, RoleEnum.NURSE, RoleEnum.CLINICIAN)),
) -> ProfileRead:
    profile = await profile_service.get_profile(user_id)
    return ProfileRead(**profile.model_dump())

