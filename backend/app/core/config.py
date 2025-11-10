from functools import lru_cache
from typing import List

from pydantic import AnyHttpUrl, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "Metro Health API"
    API_V1_PREFIX: str = "/api/v1"
    DATABASE_URL: str = "sqlite+aiosqlite:///../data/metro_health.db"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    JWT_SECRET_KEY: str = "change-me"
    JWT_ALGORITHM: str = "HS256"
    LOG_LEVEL: str = "INFO"
    ALLOWED_ORIGINS: str = "http://localhost:5173"
    USE_FAKE_REDIS: bool = True
    REDIS_URL: str = "redis://localhost:6379/0"
    SEED_ADMIN_PASSWORD: str = "ChangeMe!123"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    @field_validator("ALLOWED_ORIGINS")
    @classmethod
    def _normalize_origins(cls, value: str) -> str:
        return value.strip()

    @property
    def allowed_origins(self) -> List[AnyHttpUrl] | List[str]:
        items = [item.strip() for item in self.ALLOWED_ORIGINS.split(",") if item.strip()]
        return items


@lru_cache
def get_settings() -> Settings:
    return Settings()

