"""Streak rules. `today` is always clock.today() so time-travel works."""
from datetime import date

from app.models import UserStats


def effective(stats: UserStats, today: date) -> int:
    """Streak to display: a gap of more than one day means it already broke."""
    last = stats.last_activity_date
    if last is None or (today - last).days > 1:
        return 0
    return stats.streak_count


def register_activity(stats: UserStats, today: date) -> None:
    last = stats.last_activity_date
    if last == today:
        return
    stats.streak_count = stats.streak_count + 1 if last and (today - last).days == 1 else 1
    stats.longest_streak = max(stats.longest_streak, stats.streak_count)
    stats.last_activity_date = today