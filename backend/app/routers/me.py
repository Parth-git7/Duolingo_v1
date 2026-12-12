from fastapi import APIRouter

from app.api.deps import CurrentUser, DbSession
from app.core.clock import clock
from app.schemas.api import MeOut, SettingsIn
from app.services import profile

router = APIRouter(tags=["me"])


@router.get("/me", response_model=MeOut)
def get_me(user: CurrentUser, db: DbSession):
    out = profile.build_me(db, user, clock.today())
    db.commit()  # persists lazily regenerated hearts
    return out


@router.patch("/me/settings", response_model=MeOut)
def update_settings(body: SettingsIn, user: CurrentUser, db: DbSession):
    profile.update_settings(db, user, body)
    out = profile.build_me(db, user, clock.today())
    db.commit()
    return out
    