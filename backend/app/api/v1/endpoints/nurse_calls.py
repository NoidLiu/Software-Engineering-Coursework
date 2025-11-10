from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user, get_db, require_roles
from app.core.exceptions import AuthorizationError
from app.models.nurse_call import CallStatus
from app.models.user import RoleEnum, User
from app.schemas.nurse_call import NurseCallCreate, NurseCallEscalate, NurseCallRead, NurseCallUpdate
from app.services import nurse_call_service, patient_service

router = APIRouter()


def to_schema(call) -> NurseCallRead:
    return NurseCallRead(
        id=call.id,
        patient_id=call.patient_id,
        status=call.status,
        priority=call.priority,
        category=call.category,
        message=call.message,
        created_at=call.created_at,
        acknowledged_at=call.acknowledged_at,
        resolved_at=call.resolved_at,
        assigned_nurse_id=call.assigned_nurse_id,
        escalation_target=call.escalation_target,
        patient_name=getattr(call.patient, "preferred_name", None),
    )


@router.post("", response_model=NurseCallRead)
async def create_nurse_call(
    payload: NurseCallCreate,
    session: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles(RoleEnum.PATIENT, RoleEnum.ADMIN)),
) -> NurseCallRead:
    if current_user.role == RoleEnum.PATIENT:
        patient = await patient_service.get_patient_by_user_id(session, current_user.id)
        if not patient or payload.patient_id != patient.id:
            raise AuthorizationError("Patients may only submit calls for themselves")
    call = await nurse_call_service.create_call(
        session,
        patient_id=payload.patient_id,
        message=payload.message,
        priority=payload.priority,
        category=payload.category,
        actor_id=current_user.id,
    )
    return to_schema(call)


@router.get("", response_model=list[NurseCallRead])
async def list_nurse_calls(
    session: AsyncSession = Depends(get_db),
    statuses: list[CallStatus] = Query(default=[CallStatus.OPEN]),
    _: User = Depends(require_roles(RoleEnum.NURSE, RoleEnum.CLINICIAN, RoleEnum.ADMIN)),
) -> list[NurseCallRead]:
    calls = await nurse_call_service.list_calls(session, statuses=statuses)
    return [to_schema(call) for call in calls]


@router.get("/mine", response_model=list[NurseCallRead])
async def list_my_calls(
    session: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles(RoleEnum.PATIENT, RoleEnum.ADMIN)),
) -> list[NurseCallRead]:
    if current_user.role == RoleEnum.ADMIN:
        raise AuthorizationError("Admins must specify a patient to view calls")
    patient = await patient_service.get_patient_by_user_id(session, current_user.id)
    if not patient:
        raise AuthorizationError("Patient profile not available")
    calls = await nurse_call_service.list_calls_for_patient(session, patient_id=patient.id)
    return [to_schema(call) for call in calls]


@router.post("/{call_id}/acknowledge", response_model=NurseCallRead)
async def acknowledge_call(
    call_id: int,
    session: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles(RoleEnum.NURSE, RoleEnum.ADMIN)),
) -> NurseCallRead:
    call = await nurse_call_service.acknowledge_call(
        session,
        call_id=call_id,
        nurse_id=current_user.id,
    )
    return to_schema(call)


@router.post("/{call_id}/resolve", response_model=NurseCallRead)
async def resolve_call(
    call_id: int,
    payload: NurseCallUpdate,
    session: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles(RoleEnum.NURSE, RoleEnum.CLINICIAN, RoleEnum.ADMIN)),
) -> NurseCallRead:
    call = await nurse_call_service.resolve_call(
        session,
        call_id=call_id,
        actor_id=current_user.id,
        resolution_note=payload.resolution_note,
    )
    return to_schema(call)


@router.post("/{call_id}/escalate", response_model=NurseCallRead)
async def escalate_call(
    call_id: int,
    payload: NurseCallEscalate,
    session: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles(RoleEnum.NURSE, RoleEnum.CLINICIAN, RoleEnum.ADMIN)),
) -> NurseCallRead:
    call = await nurse_call_service.escalate_call(
        session,
        call_id=call_id,
        actor_id=current_user.id,
        escalation_target=payload.target,
    )
    return to_schema(call)


@router.get("/admin", response_model=list[NurseCallRead])
async def admin_list_calls(
    session: AsyncSession = Depends(get_db),
    statuses: list[CallStatus] | None = Query(default=None),
    _: User = Depends(require_roles(RoleEnum.ADMIN)),
) -> list[NurseCallRead]:
    calls = await nurse_call_service.list_calls(session, statuses=statuses)
    return [to_schema(call) for call in calls]


@router.delete("/{call_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_call(
    call_id: int,
    session: AsyncSession = Depends(get_db),
    _: User = Depends(require_roles(RoleEnum.ADMIN)),
) -> Response:
    await nurse_call_service.delete_call(session, call_id=call_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
