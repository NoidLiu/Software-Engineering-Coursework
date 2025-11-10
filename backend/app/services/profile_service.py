import asyncio
import json
from pathlib import Path
from typing import Any

from pydantic import BaseModel, ValidationError

from app.core.exceptions import ResourceNotFoundError

BASE_DIR = Path(__file__).resolve().parent.parent.parent / "data"
PROFILE_FILE = BASE_DIR / "user_profiles.json"


class ProfileDocument(BaseModel):
    user_id: int
    preferences: dict[str, Any]
    notification_channels: list[str]
    consent: dict[str, Any]


async def _read_profiles() -> dict[str, Any]:
    if not PROFILE_FILE.exists():
        return {}
    content = await asyncio.to_thread(PROFILE_FILE.read_text, encoding="utf-8")
    if not content.strip():
        return {}
    return json.loads(content)


async def _write_profiles(data: dict[str, Any]) -> None:
    PROFILE_FILE.parent.mkdir(parents=True, exist_ok=True)
    serialized = json.dumps(data, indent=2)
    await asyncio.to_thread(PROFILE_FILE.write_text, serialized, encoding="utf-8")


async def get_profile(user_id: int) -> ProfileDocument:
    data = await _read_profiles()
    profile_data = data.get(str(user_id))
    if not profile_data:
        raise ResourceNotFoundError(f"Profile for user {user_id} not found")
    try:
        return ProfileDocument(**profile_data)
    except ValidationError as exc:
        raise ResourceNotFoundError(f"Profile document for user {user_id} invalid") from exc


async def upsert_profile(user_id: int, payload: dict[str, Any]) -> ProfileDocument:
    data = await _read_profiles()
    defaults = {"preferences": {}, "notification_channels": [], "consent": {}}
    existing = data.get(str(user_id), {})
    merged = {**defaults, **existing, **payload, "user_id": user_id}
    profile = ProfileDocument(**merged)
    data[str(user_id)] = profile.model_dump()
    await _write_profiles(data)
    return profile
