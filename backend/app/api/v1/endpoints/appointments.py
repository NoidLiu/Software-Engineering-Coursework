from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_db, require_roles
from app.core.exceptions import AuthorizationError
from app.models.user import RoleEnum, User
from app.schemas.appointment import AppointmentCreate, AppointmentRead, AppointmentStatusUpdate
from app.services import appointment_service, patient_service, user_service

router = APIRouter()


def to_schema(appointment) -> AppointmentRead:
    return AppointmentRead(
        id=appointment.id,
        patient_id=appointment.patient_id,
        clinician_id=appointment.clinician_id,
        clinician_name=getattr(appointment.clinician, "display_name", None),
        patient_name=getattr(appointment.patient, "preferred_name", None),
        scheduled_for=appointment.scheduled_for,
        reason=appointment.reason,
        status=appointment.status,
        created_at=appointment.created_at,
        updated_at=appointment.updated_at,
    )


async def _resolve_patient_id(session: AsyncSession, current_user: User, payload: AppointmentCreate) -> int:
    if current_user.role == RoleEnum.PATIENT:
        patient = await patient_service.get_patient_by_user_id(session, current_user.id)
        if not patient:
            raise AuthorizationError("Patient record missing")
        return patient.id
    if payload.patient_id is None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="patient_id is required")
    patient = await patient_service.get_patient(session, payload.patient_id)
    if not patient:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Patient not found")
    return patient.id


async def _validate_clinician(session: AsyncSession, clinician_id: int) -> None:
    clinician = await user_service.get_user_by_id(session, clinician_id)
    if not clinician or clinician.role != RoleEnum.CLINICIAN:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Clinician not available")


@router.get("/mine", response_model=list[AppointmentRead])
async def list_my_appointments(
    session: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles(RoleEnum.PATIENT)),
) -> list[AppointmentRead]:
    patient = await patient_service.get_patient_by_user_id(session, current_user.id)
    if not patient:
        raise AuthorizationError("Patient record missing")
    appointments = await appointment_service.list_patient_appointments(session, patient.id)
    return [to_schema(appointment) for appointment in appointments]


@router.get("/assigned", response_model=list[AppointmentRead])
async def list_assigned_appointments(
    session: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles(RoleEnum.CLINICIAN, RoleEnum.ADMIN)),
    clinician_id: int | None = None,
) -> list[AppointmentRead]:
    if current_user.role == RoleEnum.ADMIN:
        if clinician_id is None:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="clinician_id is required for admins")
        target_id = clinician_id
    else:
        target_id = current_user.id
    appointments = await appointment_service.list_clinician_appointments(session, target_id)
    return [to_schema(appointment) for appointment in appointments]


@router.post("", response_model=AppointmentRead, status_code=status.HTTP_201_CREATED)
async def create_appointment(
    payload: AppointmentCreate,
    session: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles(RoleEnum.PATIENT, RoleEnum.ADMIN)),
) -> AppointmentRead:
    patient_id = await _resolve_patient_id(session, current_user, payload)
    await _validate_clinician(session, payload.clinician_id)
    appointment = await appointment_service.create_appointment(
        session,
        patient_id=patient_id,
        clinician_id=payload.clinician_id,
        scheduled_for=payload.scheduled_for,
        reason=payload.reason,
    )
    return to_schema(appointment)


@router.patch("/{appointment_id}", response_model=AppointmentRead)
async def update_appointment_status(
    appointment_id: int,
    payload: AppointmentStatusUpdate,
    session: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles(RoleEnum.CLINICIAN, RoleEnum.ADMIN)),
) -> AppointmentRead:
    appointment = await appointment_service.get_appointment(session, appointment_id)
    if not appointment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Appointment not found")
    if current_user.role != RoleEnum.ADMIN and appointment.clinician_id != current_user.id:
        raise AuthorizationError("You may only update your own appointments")
    updated = await appointment_service.update_appointment_status(session, appointment, status=payload.status)
    return to_schema(updated)


@router.get("/admin", response_model=list[AppointmentRead])
async def list_all_appointments(
    session: AsyncSession = Depends(get_db),
    _: User = Depends(require_roles(RoleEnum.ADMIN)),
) -> list[AppointmentRead]:
    appointments = await appointment_service.list_all_appointments(session)
    return [to_schema(appointment) for appointment in appointments]


@router.delete("/{appointment_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_appointment(
    appointment_id: int,
    session: AsyncSession = Depends(get_db),
    _: User = Depends(require_roles(RoleEnum.ADMIN)),
) -> Response:
    appointment = await appointment_service.get_appointment(session, appointment_id)
    if not appointment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Appointment not found")
    await appointment_service.delete_appointment(session, appointment)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
