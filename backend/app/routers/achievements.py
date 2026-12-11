from fastapi import APIRouter

from app.api.deps import CurrentUser, DbSession
from app.core.clock import clock
from app.schemas.api import AchievementStatus
from app.services import achievements

router = APIRouter(tags=["social"])


@router.get("/achievements", response_model=list[AchievementStatus])
def list_achievements(user: CurrentUser, db: DbSession):
    return achievements.list_for_user(db, user.id, user.stats, clock.today())