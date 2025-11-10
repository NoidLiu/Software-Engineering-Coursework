from datetime import datetime, timezone
from typing import Sequence

from sqlalchemy import select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ConflictError, ResourceNotFoundError
from app.core.events import event_bus
from app.models.nurse_call import CallPriority, CallStatus, NurseCall
from app.services import audit_service, patient_service


async def get_call(session: AsyncSession, call_id: int) -> NurseCall:
    result = await session.execute(
        select(NurseCall)
            .options(selectinload(NurseCall.patient))
            .where(NurseCall.id == call_id)
    )
    call = result.scalar_one_or_none()
    if not call:
        raise ResourceNotFoundError(f"Nurse call {call_id} not found")
    return call


async def list_calls(
    session: AsyncSession,
    *,
    statuses: Sequence[CallStatus] | None = None,
    limit: int = 50,
) -> list[NurseCall]:
    query = (
        select(NurseCall)
        .options(selectinload(NurseCall.patient))
        .order_by(NurseCall.created_at.desc())
    )
    if statuses:
        query = query.where(NurseCall.status.in_(statuses))
    result = await session.execute(query.limit(limit))
    return list(result.scalars().all())


async def list_calls_for_patient(
    session: AsyncSession,
    *,
    patient_id: int,
    limit: int = 20,
) -> list[NurseCall]:
    query = (
        select(NurseCall)
        .options(selectinload(NurseCall.patient))
        .where(NurseCall.patient_id == patient_id)
        .order_by(NurseCall.created_at.desc())
        .limit(limit)
    )
    result = await session.execute(query)
    return list(result.scalars().all())


async def create_call(
    session: AsyncSession,
    *,
    patient_id: int,
    message: str,
    priority: CallPriority,
    category: str,
    actor_id: int | None,
) -> NurseCall:
    patient = await patient_service.get_patient(session, patient_id)
    if not patient:
        raise ResourceNotFoundError(f"Patient {patient_id} not found")

    now = datetime.now(timezone.utc)
    call = NurseCall(
        patient_id=patient_id,
        status=CallStatus.OPEN,
        priority=priority,
        category=category,
        message=message,
        created_at=now,
    )
    session.add(call)
    await session.commit()
    await session.refresh(call)

    await audit_service.record_event(
        session,
        event_type="nurse_call.created",
        actor_id=actor_id,
        nurse_call_id=call.id,
        payload={"priority": priority.value, "category": category},
    )
    await event_bus.publish(
        "nurse_call.created",
        {
            "call_id": call.id,
            "patient_id": patient_id,
            "priority": priority.value,
            "category": category,
            "created_at": now.isoformat(),
        },
    )
    return call


async def acknowledge_call(
    session: AsyncSession,
    *,
    call_id: int,
    nurse_id: int,
) -> NurseCall:
    call = await get_call(session, call_id)
    if call.status not in {CallStatus.OPEN, CallStatus.ESCALATED}:
        raise ConflictError(f"Cannot acknowledge call {call_id} in state {call.status}")

    now = datetime.now(timezone.utc)
    call.status = CallStatus.ACKNOWLEDGED
    call.assigned_nurse_id = nurse_id
    call.acknowledged_at = now
    await session.commit()
    await session.refresh(call)

    await audit_service.record_event(
        session,
        event_type="nurse_call.acknowledged",
        actor_id=nurse_id,
        nurse_call_id=call.id,
        payload={"status": call.status.value},
    )
    await event_bus.publish(
        "nurse_call.acknowledged",
        {
            "call_id": call.id,
            "nurse_id": nurse_id,
            "acknowledged_at": now.isoformat(),
        },
    )
    return call


async def resolve_call(
    session: AsyncSession,
    *,
    call_id: int,
    actor_id: int,
    resolution_note: str | None,
) -> NurseCall:
    call = await get_call(session, call_id)
    if call.status not in {CallStatus.ACKNOWLEDGED, CallStatus.ESCALATED}:
        raise ConflictError(f"Cannot resolve call {call_id} in state {call.status}")

    now = datetime.now(timezone.utc)
    call.status = CallStatus.RESOLVED
    call.resolved_at = now
    await session.commit()
    await session.refresh(call)

    await audit_service.record_event(
        session,
        event_type="nurse_call.resolved",
        actor_id=actor_id,
        nurse_call_id=call.id,
        payload={"note": resolution_note},
    )
    await event_bus.publish(
        "nurse_call.resolved",
        {
            "call_id": call.id,
            "resolved_at": now.isoformat(),
            "resolution_note": resolution_note,
        },
    )
    return call


async def escalate_call(
    session: AsyncSession,
    *,
    call_id: int,
    actor_id: int,
    escalation_target: str,
) -> NurseCall:
    call = await get_call(session, call_id)
    if call.status == CallStatus.RESOLVED:
        raise ConflictError("Cannot escalate a resolved call")

    call.status = CallStatus.ESCALATED
    call.escalation_target = escalation_target
    await session.commit()
    await session.refresh(call)

    await audit_service.record_event(
        session,
        event_type="nurse_call.escalated",
        actor_id=actor_id,
        nurse_call_id=call.id,
        payload={"target": escalation_target},
    )
    await event_bus.publish(
        "nurse_call.escalated",
        {
            "call_id": call.id,
            "target": escalation_target,
        },
    )
    return call


async def delete_call(session: AsyncSession, *, call_id: int) -> None:
    call = await get_call(session, call_id)
    await session.delete(call)
    await session.commit()
