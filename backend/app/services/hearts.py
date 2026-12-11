"""Hearts: lazy regeneration computed from timestamps (no scheduler)."""
from datetime import datetime, timedelta

from app.core.clock import clock
from app.core.config import get_settings
from app.core.errors import DomainError
from app.models import UserStats


def refresh(stats: UserStats, now: datetime | None = None) -> UserStats:
    s, now = get_settings(), now or clock.now()
    if stats.hearts >= s.max_hearts:
        stats.hearts, stats.hearts_updated_at = s.max_hearts, now
        return stats
    if now < stats.hearts_updated_at:  # clock moved backwards (dev time-travel reset)
        stats.hearts_updated_at = now
    regen = timedelta(hours=s.heart_regen_hours)
    gained = (now - stats.hearts_updated_at) // regen
    if gained:
        stats.hearts = min(s.max_hearts, stats.hearts + gained)
        full = stats.hearts >= s.max_hearts
        stats.hearts_updated_at = now if full else stats.hearts_updated_at + gained * regen
    return stats


def seconds_to_next(stats: UserStats, now: datetime | None = None) -> int | None:
    s, now = get_settings(), now or clock.now()
    if stats.hearts >= s.max_hearts:
        return None
    due = stats.hearts_updated_at + timedelta(hours=s.heart_regen_hours)
    return max(0, int((due - now).total_seconds()))


def lose_one(stats: UserStats, now: datetime | None = None) -> None:
    now = now or clock.now()
    if stats.hearts >= get_settings().max_hearts:
        stats.hearts_updated_at = now  # regen timer starts at the first loss
    stats.hearts = max(0, stats.hearts - 1)


def refill_with_gems(stats: UserStats) -> None:
    s = get_settings()
    refresh(stats)
    if stats.hearts >= s.max_hearts:
        raise DomainError("hearts_full", "Your hearts are already full", 409)
    if stats.gems < s.refill_cost_gems:
        raise DomainError("not_enough_gems", "Not enough gems", 402)
    stats.gems -= s.refill_cost_gems
    stats.hearts, stats.hearts_updated_at = s.max_hearts, clock.now()


def snapshot(stats: UserStats) -> dict:
    return {"hearts": stats.hearts, "max_hearts": get_settings().max_hearts,
            "next_heart_in_seconds": seconds_to_next(stats)}