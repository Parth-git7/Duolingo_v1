"""Weekly league standings.

Rivals are seeded users. When a new week starts, last week's final standings decide the outcome:
the top PROMOTION_ZONE move up one league (the learner together with the rivals who finished
there), everyone else stays. The new cohort is then rebuilt to COHORT_SIZE with simulated rival
XP, so a league is never empty. Cohorts are simulated for one real learner, not real matchmaking.
"""
import random
from datetime import date, timedelta

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import DailyXP, League, LeagueMembership, User

PROMOTION_ZONE = 5
COHORT_SIZE = 15


def week_start(d: date) -> date:
    return d - timedelta(days=d.weekday())


def _final_standings(db: Session, membership: LeagueMembership) -> list[int]:
    """User ids of a finished week's cohort, best first (ties broken by id, like the live board)."""
    return list(db.scalars(
        select(LeagueMembership.user_id)
        .where(LeagueMembership.league_id == membership.league_id,
               LeagueMembership.week_start == membership.week_start)
        .order_by(LeagueMembership.weekly_xp.desc(), LeagueMembership.user_id)
    ))


def ensure_membership(db: Session, user_id: int, today: date) -> LeagueMembership:
    ws = week_start(today)
    current = db.scalar(select(LeagueMembership).where(
        LeagueMembership.user_id == user_id, LeagueMembership.week_start == ws))
    if current:
        return current

    last = db.scalar(select(LeagueMembership).where(LeagueMembership.user_id == user_id)
                     .order_by(LeagueMembership.week_start.desc()).limit(1))
    league = db.get(League, last.league_id) if last else db.scalar(select(League).order_by(League.tier).limit(1))

    carry: list[int] = []  # rivals who come along into this week's cohort
    if last and last.week_start < ws:
        finished = _final_standings(db, last)
        higher = db.scalar(select(League).where(League.tier == league.tier + 1))
        if higher and user_id in finished[:PROMOTION_ZONE]:
            league = higher
            carry = [u for u in finished[:PROMOTION_ZONE] if u != user_id]  # promoted together
        else:
            carry = [u for u in finished if u != user_id]                    # same cohort again

    weekly = db.scalar(select(func.coalesce(func.sum(DailyXP.xp), 0))
                       .where(DailyXP.user_id == user_id, DailyXP.date >= ws))
    current = LeagueMembership(user_id=user_id, league_id=league.id, week_start=ws, weekly_xp=weekly)
    db.add(current)
    db.flush()  # autoflush is off: make the row visible to the queries below
    _fill_cohort(db, league, ws, carry)
    return current


def _fill_cohort(db: Session, league: League, ws: date, carry: list[int]) -> None:
    """Give the cohort its rivals: carried-over ones first, then top up from the rival pool."""
    taken = set(db.scalars(select(LeagueMembership.user_id).where(LeagueMembership.week_start == ws)))
    size = db.scalar(select(func.count()).select_from(LeagueMembership).where(
        LeagueMembership.league_id == league.id, LeagueMembership.week_start == ws))
    pool = db.scalars(select(User.id).where(User.username.startswith("rival_", autoescape=True)).order_by(User.id))
    candidates = [u for u in dict.fromkeys([*carry, *pool]) if u not in taken]

    lo, hi = 10 + 30 * (league.tier - 1), 220 + 80 * (league.tier - 1)  # higher leagues earn more
    for uid in candidates[: max(0, COHORT_SIZE - size)]:
        xp = random.Random(f"{uid}-{ws}-{league.tier}").randint(lo, hi)  # deterministic per rival per week
        db.add(LeagueMembership(user_id=uid, league_id=league.id, week_start=ws, weekly_xp=xp))
    db.flush()


def _promoted_from(db: Session, mine: LeagueMembership, league: League) -> str | None:
    """Name of the league the learner just came up from (only during their first week in the new one)."""
    prev = db.scalar(select(LeagueMembership).where(
        LeagueMembership.user_id == mine.user_id, LeagueMembership.week_start < mine.week_start)
        .order_by(LeagueMembership.week_start.desc()).limit(1))
    if prev and prev.league_id != mine.league_id:
        prev_league = db.get(League, prev.league_id)
        if prev_league.tier < league.tier:
            return prev_league.name
    return None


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
            "promoted_from": _promoted_from(db, mine, league),
            "my_rank": next(e["rank"] for e in entries if e["is_me"]), "entries": entries}