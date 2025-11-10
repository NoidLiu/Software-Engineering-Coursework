from fastapi import APIRouter, Depends, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user, get_db
from app.schemas.auth import LoginRequest, Token
from app.schemas.user import UserRead
from app.services import auth_service

router = APIRouter()


@router.post("/token", response_model=Token)
async def login_for_access_token(
    form_data: OAuth2PasswordRequestForm = Depends(),
    session: AsyncSession = Depends(get_db),
) -> Token:
    user = await auth_service.authenticate_user(session, form_data.username, form_data.password)
    token = await auth_service.issue_token(user)
    return Token(access_token=token)


@router.post("/login", response_model=Token)
async def login_with_json_payload(
    payload: LoginRequest,
    session: AsyncSession = Depends(get_db),
) -> Token:
    user = await auth_service.authenticate_user(session, payload.username, payload.password)
    token = await auth_service.issue_token(user)
    return Token(access_token=token)


@router.get("/me", response_model=UserRead)
async def read_current_user(current_user=Depends(get_current_user)) -> UserRead:
    return UserRead.model_validate(current_user)
