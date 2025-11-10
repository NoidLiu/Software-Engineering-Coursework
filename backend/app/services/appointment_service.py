from collections.abc import Sequence
from datetime import datetime

from sqlalchemy import select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.appointment import Appointment, AppointmentStatus


async def create_appointment(
    session: AsyncSession,
    *,
    patient_id: int,
    clinician_id: int,
    scheduled_for: datetime,
    reason: str,
) -> Appointment:
    appointment = Appointment(
        patient_id=patient_id,
        clinician_id=clinician_id,
        scheduled_for=scheduled_for,
        reason=reason,
    )
    session.add(appointment)
    await session.commit()
    await session.refresh(appointment, attribute_names=["clinician", "patient"])
    return appointment


async def list_patient_appointments(session: AsyncSession, patient_id: int) -> Sequence[Appointment]:
    result = await session.execute(
        select(Appointment)
        .options(selectinload(Appointment.clinician), selectinload(Appointment.patient))
        .where(Appointment.patient_id == patient_id)
        .order_by(Appointment.scheduled_for.desc())
    )
    return result.scalars().all()


async def list_clinician_appointments(session: AsyncSession, clinician_id: int) -> Sequence[Appointment]:
    result = await session.execute(
        select(Appointment)
        .options(selectinload(Appointment.clinician), selectinload(Appointment.patient))
        .where(Appointment.clinician_id == clinician_id)
        .order_by(Appointment.scheduled_for.asc())
    )
    return result.scalars().all()


async def list_all_appointments(session: AsyncSession) -> Sequence[Appointment]:
    result = await session.execute(
        select(Appointment)
        .options(selectinload(Appointment.clinician), selectinload(Appointment.patient))
        .order_by(Appointment.scheduled_for.desc())
    )
    return result.scalars().all()


async def get_appointment(session: AsyncSession, appointment_id: int) -> Appointment | None:
    result = await session.execute(
        select(Appointment)
        .options(selectinload(Appointment.clinician), selectinload(Appointment.patient))
        .where(Appointment.id == appointment_id)
    )
    return result.scalar_one_or_none()


async def update_appointment_status(
    session: AsyncSession,
    appointment: Appointment,
    *,
    status: AppointmentStatus,
) -> Appointment:
    appointment.status = status
    session.add(appointment)
    await session.commit()
    await session.refresh(appointment, attribute_names=["clinician", "patient"])
    return appointment


async def delete_appointment(session: AsyncSession, appointment: Appointment) -> None:
    await session.delete(appointment)
    await session.commit()
