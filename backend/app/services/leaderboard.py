"""Weekly league standings. Rivals are seeded; on a new week they are rolled over with simulated XP."""
import random
from datetime import date, timedelta

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import DailyXP, League, LeagueMembership, User

PROMOTION_ZONE = 5


def week_start(d: date) -> date:
    return d - timedelta(days=d.weekday())


def ensure_membership(db: Session, user_id: int, today: date) -> LeagueMembership:
    ws = week_start(today)
    current = db.scalar(select(LeagueMembership).where(
        LeagueMembership.user_id == user_id, LeagueMembership.week_start == ws))
    if current:
        return current
    last = db.scalar(select(LeagueMembership).where(LeagueMembership.user_id == user_id)
                     .order_by(LeagueMembership.week_start.desc()).limit(1))
    league_id = last.league_id if last else db.scalar(select(League.id).order_by(League.tier))
    weekly = db.scalar(select(func.coalesce(func.sum(DailyXP.xp), 0))
                       .where(DailyXP.user_id == user_id, DailyXP.date >= ws))
    current = LeagueMembership(user_id=user_id, league_id=league_id, week_start=ws, weekly_xp=weekly)
    db.add(current)
    db.flush()  # autoflush is off: make the row visible to the queries below
    if last:
        _roll_cohort(db, last, ws)
    return current


def _roll_cohort(db: Session, last: LeagueMembership, ws: date) -> None:
    have = set(db.scalars(select(LeagueMembership.user_id).where(LeagueMembership.week_start == ws)))
    cohort = db.scalars(select(LeagueMembership.user_id).where(
        LeagueMembership.league_id == last.league_id, LeagueMembership.week_start == last.week_start))
    for uid in cohort:
        if uid not in have:
            xp = random.Random(f"{uid}-{ws}").randint(10, 220)  # deterministic per rival per week
            db.add(LeagueMembership(user_id=uid, league_id=last.league_id, week_start=ws, weekly_xp=xp))
    db.flush()


def standings(db: Session, user: User, today: date) -> dict:
    mine = ensure_membership(db, user.id, today)
    rows = db.execute(
        select(LeagueMembership.user_id, LeagueMembership.weekly_xp, User.display_name, User.avatar)
        .select_from(LeagueMembership).join(User, User.id == LeagueMembership.user_id)
        .where(LeagueMembership.week_start == mine.week_start, LeagueMembership.league_id == mine.league_id)
        .order_by(LeagueMembership.weekly_xp.desc(), User.id)
    ).all()
    entries = [{"rank": i, "user_id": r.user_id, "display_name": r.display_name, "avatar": r.avatar,
                "weekly_xp": r.weekly_xp, "is_me": r.user_id == user.id} for i, r in enumerate(rows, start=1)]
    league = db.get(League, mine.league_id)
    return {"league": {"name": league.name, "tier": league.tier}, "week_start": mine.week_start,
            "days_left": (mine.week_start + timedelta(days=7) - today).days,
            "promotion_zone": PROMOTION_ZONE,
            "my_rank": next(e["rank"] for e in entries if e["is_me"]), "entries": entries}