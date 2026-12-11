"""Injectable clock.

All time-based rules (hearts regeneration, streaks, daily XP) must call
`clock.now()` / `clock.today()` instead of datetime.utcnow(). The dev
endpoint can then shift time forward to test streak logic.

Datetimes are naive UTC everywhere (SQLite has no timezone support).
NOTE: the offset is in-process memory; run a single worker in dev/demo.
"""
from datetime import date, datetime, timedelta, timezone


class Clock:
    def __init__(self) -> None:
        self._offset = timedelta(0)

    def now(self) -> datetime:
        return datetime.now(timezone.utc).replace(tzinfo=None) + self._offset

    def today(self) -> date:
        return self.now().date()

    def advance(self, *, days: int = 0, hours: int = 0) -> None:
        self._offset += timedelta(days=days, hours=hours)

    def reset(self) -> None:
        self._offset = timedelta(0)


clock = Clock()


def get_clock() -> Clock:
    """FastAPI dependency (override in tests)."""
    return clock
