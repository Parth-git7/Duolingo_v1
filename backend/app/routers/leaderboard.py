from fastapi import APIRouter

from app.api.deps import CurrentUser, DbSession
from app.core.clock import clock
from app.schemas.api import LeaderboardOut
from app.services import leaderboard

router = APIRouter(tags=["social"])


@router.get("/leaderboard", response_model=LeaderboardOut)
def get_leaderboard(user: CurrentUser, db: DbSession):
    out = leaderboard.standings(db, user, clock.today())
    db.commit()  # may create this week's membership
    return out