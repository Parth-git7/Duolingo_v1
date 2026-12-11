"""The /me payload and settings updates."""
from datetime import date, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Course, DailyXP, User
from app.schemas.api import SettingsIn
from app.services import hearts, leaderboard, streaks
from app.services import xp as xp_svc


def build_me(db: Session, user: User, today: date) -> dict:
    stats = user.stats
    hearts.refresh(stats)
    course = db.get(Course, stats.current_course_id) if stats.current_course_id else None

    ws = leaderboard.week_start(today)
    per_day = {r.date: r.xp for r in db.scalars(select(DailyXP).where(
        DailyXP.user_id == user.id, DailyXP.date >= ws, DailyXP.date < ws + timedelta(days=7)))}
    week = []
    for i in range(7):
        d = ws + timedelta(days=i)
        week.append({"day": d, "label": "MTWTFSS"[i], "xp": per_day.get(d, 0),
                     "goal_met": per_day.get(d, 0) >= user.daily_goal_xp, "is_today": d == today})

    xp_today = xp_svc.xp_on(db, user.id, today)
    return {
        "id": user.id, "username": user.username, "display_name": user.display_name, "avatar": user.avatar,
        "daily_goal_xp": user.daily_goal_xp, "dark_mode": user.dark_mode, "sound_on": user.sound_on,
        "joined_at": user.created_at,
        "course": {"id": course.id, "title": course.title, "flag": course.flag} if course else None,
        "stats": {
            "total_xp": stats.total_xp, "gems": stats.gems,
            "streak": {"count": streaks.effective(stats, today), "longest": stats.longest_streak,
                       "extended_today": stats.last_activity_date == today},
            "hearts": hearts.snapshot(stats),
            "daily_goal": {"xp_today": xp_today, "goal": user.daily_goal_xp,
                           "reached": xp_today >= user.daily_goal_xp},
        },
        "week": week,
    }


def update_settings(db: Session, user: User, body: SettingsIn) -> None:
    for field, value in body.model_dump(exclude_none=True).items():
        setattr(user, field, value)
    db.commit()