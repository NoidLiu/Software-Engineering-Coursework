from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import AuthorizationError
from app.core.dependencies import get_current_user, get_db, require_roles
from app.models.user import RoleEnum, User
from app.schemas.patient import PatientRead
from app.services import patient_service

router = APIRouter()


def to_schema(model) -> PatientRead:
    return PatientRead.model_validate(model)


@router.get("", response_model=list[PatientRead])
async def list_patients(
    session: AsyncSession = Depends(get_db),
    _: User = Depends(require_roles(RoleEnum.NURSE, RoleEnum.CLINICIAN, RoleEnum.ADMIN)),
) -> list[PatientRead]:
    patients = await patient_service.list_patients(session)
    return [to_schema(patient) for patient in patients]


@router.get("/me", response_model=PatientRead)
async def me(
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_db),
) -> PatientRead:
    patient = await patient_service.get_patient_by_user_id(session, current_user.id)
    if not patient:
        raise AuthorizationError("Patient profile not available for this user")
    return PatientRead.model_validate(patient)
