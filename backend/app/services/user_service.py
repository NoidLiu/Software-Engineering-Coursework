from collections.abc import Sequence

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import get_password_hash
from app.models.user import RoleEnum, User


async def get_user_by_username(session: AsyncSession, username: str) -> User | None:
    result = await session.execute(select(User).where(User.username == username))
    return result.scalar_one_or_none()


async def get_user_by_id(session: AsyncSession, user_id: int) -> User | None:
    result = await session.execute(select(User).where(User.id == user_id))
    return result.scalar_one_or_none()


async def create_user(
    session: AsyncSession,
    *,
    username: str,
    password: str,
    role: RoleEnum,
    display_name: str,
    is_active: bool = True,
) -> User:
    user = User(
        username=username,
        hashed_password=get_password_hash(password),
        role=role,
        display_name=display_name,
        is_active=is_active,
    )
    session.add(user)
    await session.commit()
    await session.refresh(user)
    return user


async def list_users_by_role(session: AsyncSession, role: RoleEnum) -> Sequence[User]:
    result = await session.execute(select(User).where(User.role == role))
    return result.scalars().all()

