from fastapi import APIRouter

from app.api.v1.endpoints import appointments, auth, feedback, health, nurse_calls, patients, profiles, users

api_router = APIRouter()
api_router.include_router(health.router, prefix="/health", tags=["health"])
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(patients.router, prefix="/patients", tags=["patients"])
api_router.include_router(nurse_calls.router, prefix="/nurse-calls", tags=["nurse-calls"])
api_router.include_router(feedback.router, prefix="/feedback", tags=["feedback"])
api_router.include_router(profiles.router, prefix="/profiles", tags=["profiles"])
api_router.include_router(appointments.router, prefix="/appointments", tags=["appointments"])
api_router.include_router(users.router, prefix="/users", tags=["users"])

__all__ = ["api_router"]
