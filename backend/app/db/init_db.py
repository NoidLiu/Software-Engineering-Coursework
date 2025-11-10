from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.db.session import async_session_factory, get_engine
from app.models import Base
from app.models.patient import Patient
from app.models.user import RoleEnum, User
from app.services import auth_service, profile_service, user_service


async def init_db() -> None:
    engine = get_engine()
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async_session = async_session_factory()
    async with async_session() as session:
        await auth_service.ensure_seed_users(session, admin_password=get_settings().SEED_ADMIN_PASSWORD)
        await _ensure_demo_users(session)


async def _ensure_demo_users(session: AsyncSession) -> None:
    patient_user = await _ensure_user_with_patient(
        session,
        username="patient.alvarez",
        display_name="Maria Alvarez",
        password="PatientPortal!23",
        mrn="MH-0001",
        room="4A-12",
        risk_level="high",
    )
    await profile_service.upsert_profile(
        patient_user.id,
        {
            "preferences": {
                "theme": "light",
                "language": "en-US",
                "quick_actions": ["call-nurse", "pain-assessment"],
            },
            "notification_channels": ["bedside-panel"],
            "consent": {"hipaa_ack": True, "share_with_family": False},
        },
    )

    nurse_user = await _ensure_staff_user(
        session,
        username="nurse.johnson",
        display_name="Alex Johnson RN",
        password="NurseCommand!23",
        role=RoleEnum.NURSE,
    )
    await profile_service.upsert_profile(
        nurse_user.id,
        {
            "preferences": {
                "dashboard_cards": ["active-calls", "high-risk-patients"],
                "ack_sound": "gentle-tone",
            },
            "notification_channels": ["mobile", "nurse-station-display"],
            "consent": {"receive_alerts": True},
        },
    )

    clinician_user = await _ensure_staff_user(
        session,
        username="clinician.tan",
        display_name="Dr. Elaine Tan",
        password="ClinicianInsight!23",
        role=RoleEnum.CLINICIAN,
    )
    await profile_service.upsert_profile(
        clinician_user.id,
        {
            "preferences": {
                "default_view": "priority",
                "analytics_filters": {"unit": "4A", "sentiment_threshold": 0.2},
            },
            "notification_channels": ["email", "mobile"],
            "consent": {"receive_alerts": True},
        },
    )

    admin_user = await user_service.get_user_by_username(session, "admin")
    if admin_user:
        await profile_service.upsert_profile(
            admin_user.id,
            {
                "preferences": {"observability": ["audit-log", "system-health"]},
                "notification_channels": ["email"],
                "consent": {"receive_alerts": True},
            },
        )


async def _ensure_staff_user(
    session: AsyncSession,
    *,
    username: str,
    display_name: str,
    password: str,
    role: RoleEnum,
) -> User:
    existing = await user_service.get_user_by_username(session, username)
    if existing:
        return existing
    return await user_service.create_user(
        session,
        username=username,
        password=password,
        display_name=display_name,
        role=role,
    )


async def _ensure_user_with_patient(
    session: AsyncSession,
    *,
    username: str,
    display_name: str,
    password: str,
    mrn: str,
    room: str,
    risk_level: str,
) -> User:
    user = await user_service.get_user_by_username(session, username)
    if not user:
        user = await user_service.create_user(
            session,
            username=username,
            password=password,
            display_name=display_name,
            role=RoleEnum.PATIENT,
        )

    result = await session.execute(select(Patient).where(Patient.user_id == user.id))
    patient = result.scalar_one_or_none()
    if not patient:
        patient = Patient(
            user_id=user.id,
            mrn=mrn,
            preferred_name=display_name.split()[0],
            room_number=room,
            risk_level=risk_level,
            admitted_at=datetime.now(timezone.utc),
        )
        session.add(patient)
        try:
            await session.commit()
        except IntegrityError:
            await session.rollback()
    return user
