from collections.abc import AsyncGenerator, Sequence
from typing import Annotated, Callable

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.exceptions import AuthorizationError
from app.core.security import TokenPayload, decode_access_token
from app.db.session import async_session_factory
from app.models.user import RoleEnum, User
from app.services import user_service

settings = get_settings()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_PREFIX}/auth/token")


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    session_factory = async_session_factory()
    async with session_factory() as session:
        yield session


async def get_current_user(
    token: Annotated[str, Depends(oauth2_scheme)],
    session: Annotated[AsyncSession, Depends(get_db)],
) -> User:
    try:
        payload: TokenPayload = decode_access_token(token)
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token") from exc

    user = await user_service.get_user_by_id(session, int(payload.sub))
    if not user or not user.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Inactive user")
    return user


def require_roles(*roles: Sequence[RoleEnum]) -> Callable[[User], User]:
    async def _role_checker(user: Annotated[User, Depends(get_current_user)]) -> User:
        if roles and user.role not in roles:
            raise AuthorizationError("Insufficient permissions")
        return user

    return _role_checker
