from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.patient import Patient


async def get_patient(session: AsyncSession, patient_id: int) -> Patient | None:
    result = await session.execute(select(Patient).where(Patient.id == patient_id))
    return result.scalar_one_or_none()


async def list_patients(session: AsyncSession) -> list[Patient]:
    result = await session.execute(select(Patient))
    return list(result.scalars().all())


async def get_patient_by_user_id(session: AsyncSession, user_id: int) -> Patient | None:
    result = await session.execute(select(Patient).where(Patient.user_id == user_id))
    return result.scalar_one_or_none()
