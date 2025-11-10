from __future__ import annotations

from pathlib import Path

from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from app.core.config import get_settings

_engine: AsyncEngine | None = None
_session_factory: async_sessionmaker[AsyncSession] | None = None


def _resolve_database_url() -> str:
    settings = get_settings()
    url = settings.DATABASE_URL
    if url.startswith("sqlite"):
        base_dir = Path(__file__).resolve().parent.parent.parent
        path_part = settings.DATABASE_URL.split("///", maxsplit=1)[-1]
        db_path = Path(path_part)
        if not db_path.is_absolute():
            db_path = (base_dir / path_part).resolve()
        return f"sqlite+aiosqlite:///{db_path}"
    return url


def get_engine() -> AsyncEngine:
    global _engine
    if _engine is None:
        database_url = _resolve_database_url()
        _engine = create_async_engine(database_url, echo=False, pool_pre_ping=True)
    return _engine


def async_session_factory() -> async_sessionmaker[AsyncSession]:
    global _session_factory
    if _session_factory is None:
        _session_factory = async_sessionmaker(
            bind=get_engine(),
            expire_on_commit=False,
            autoflush=False,
        )
    return _session_factory
