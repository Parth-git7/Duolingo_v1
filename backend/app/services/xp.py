"""XP rules and the writes that keep total_xp, daily_xp and weekly league XP in step."""
from datetime import date

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.models import DailyXP, User, UserStats
from app.models.enums import LessonType
from app.services import leaderboard


def lesson_xp(lesson_type: LessonType, mistakes: int) -> tuple[int, int]:
    """(base, bonus). Legendary pays more; a flawless run earns the perfect bonus."""
    s = get_settings()
    base = s.legendary_lesson_xp if lesson_type == LessonType.LEGENDARY else s.base_lesson_xp
    return base, (s.perfect_lesson_bonus_xp if mistakes == 0 else 0)


def xp_on(db: Session, user_id: int, day: date) -> int:
    return db.scalar(select(DailyXP.xp).where(DailyXP.user_id == user_id, DailyXP.date == day)) or 0


def add_xp(db: Session, user: User, stats: UserStats, amount: int, today: date) -> None:
    membership = leaderboard.ensure_membership(db, user.id, today)  # before the new row exists
    stats.total_xp += amount
    row = db.get(DailyXP, (user.id, today))
    if row:
        row.xp += amount
    else:
        db.add(DailyXP(user_id=user.id, date=today, xp=amount))
    membership.weekly_xp += amount