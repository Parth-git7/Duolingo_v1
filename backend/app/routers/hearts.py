from fastapi import APIRouter

from app.api.deps import CurrentUser, DbSession
from app.schemas.api import RefillOut
from app.services import hearts

router = APIRouter(tags=["hearts"])


@router.post("/hearts/refill", response_model=RefillOut)
def refill_hearts(user: CurrentUser, db: DbSession):
    hearts.refill_with_gems(user.stats)
    db.commit()
    return {"hearts": hearts.snapshot(user.stats), "gems": user.stats.gems}