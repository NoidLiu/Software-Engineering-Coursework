from fastapi import APIRouter

router = APIRouter()


@router.get("/live", tags=["health"])
async def liveness_probe() -> dict[str, str]:
    return {"status": "alive"}


@router.get("/ready", tags=["health"])
async def readiness_probe() -> dict[str, str]:
    return {"status": "ready"}

