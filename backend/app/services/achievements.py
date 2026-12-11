"""Achievement evaluation. Metrics map 1:1 to `achievements.metric`."""
from datetime import date

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Achievement, LessonAttempt, UserAchievement, UserStats
from app.models.enums import AttemptStatus
from app.services import streaks


def _metrics(db: Session, user_id: int, stats: UserStats, streak: int) -> dict[str, int]:
    passed = select(func.count()).select_from(LessonAttempt).where(
        LessonAttempt.user_id == user_id, LessonAttempt.status == AttemptStatus.PASSED)
    return {"total_xp": stats.total_xp, "streak": streak, "lessons": db.scalar(passed),
            "perfect_lessons": db.scalar(passed.where(LessonAttempt.mistakes == 0))}


def check_new(db: Session, user_id: int, stats: UserStats) -> list[Achievement]:
    """Call after flushing the finished attempt (autoflush is off)."""
    values = _metrics(db, user_id, stats, stats.streak_count)
    owned = set(db.scalars(select(UserAchievement.achievement_id).where(UserAchievement.user_id == user_id)))
    unlocked = []
    for a in db.scalars(select(Achievement).order_by(Achievement.id)):
        if a.id not in owned and values.get(a.metric, 0) >= a.threshold:
            db.add(UserAchievement(user_id=user_id, achievement_id=a.id))
            unlocked.append(a)
    return unlocked


def list_for_user(db: Session, user_id: int, stats: UserStats, today: date) -> list[dict]:
    values = _metrics(db, user_id, stats, streaks.effective(stats, today))
    owned = {ua.achievement_id: ua.unlocked_at for ua in
             db.scalars(select(UserAchievement).where(UserAchievement.user_id == user_id))}
    return [{"code": a.code, "title": a.title, "description": a.description, "icon": a.icon, "tier": a.tier,
             "threshold": a.threshold, "progress": min(values.get(a.metric, 0), a.threshold),
             "unlocked": a.id in owned, "unlocked_at": owned.get(a.id)}
            for a in db.scalars(select(Achievement).order_by(Achievement.metric, Achievement.threshold))]