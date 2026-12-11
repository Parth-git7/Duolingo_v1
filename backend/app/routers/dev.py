"""Dev-only helpers (mounted when ENABLE_DEV_ENDPOINTS=true)."""
from fastapi import APIRouter

from app.api.deps import DbSession
from app.core.clock import clock
from app.schemas.api import ClockOut, TimeTravelIn
from app.seed import reset_all, seed_all

router = APIRouter(prefix="/dev", tags=["dev"])


def _clock() -> dict:
    return {"now": clock.now(), "today": clock.today()}


@router.get("/clock", response_model=ClockOut)
def get_clock():
    return _clock()


@router.post("/time-travel", response_model=ClockOut)
def time_travel(body: TimeTravelIn):
    clock.advance(days=body.days, hours=body.hours)
    return _clock()


@router.post("/reset-time", response_model=ClockOut)
def reset_time():
    clock.reset()
    return _clock()


@router.post("/reset", response_model=ClockOut)
def reset_data(db: DbSession):
    reset_all(db)
    clock.reset()
    seed_all(db)
    return _clock()