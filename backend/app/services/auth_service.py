from datetime import datetime, timezone

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import AuthenticationError
from app.core.security import create_access_token, verify_password
from app.models.user import RoleEnum, User
from app.services import user_service


async def authenticate_user(session: AsyncSession, username: str, password: str) -> User:
    user = await user_service.get_user_by_username(session, username)
    if not user or not verify_password(password, user.hashed_password):
        raise AuthenticationError("Incorrect username or password")
    user.last_login_at = datetime.now(timezone.utc)
    await session.commit()
    await session.refresh(user)
    return user


async def issue_token(user: User) -> str:
    return create_access_token(subject=str(user.id), role=user.role)


async def ensure_seed_users(session: AsyncSession, *, admin_password: str) -> None:
    existing = await user_service.get_user_by_username(session, "admin")
    if existing:
        return
    await user_service.create_user(
        session,
        username="admin",
        password=admin_password,
        display_name="System Administrator",
        role=RoleEnum.ADMIN,
        is_active=True,
    )

