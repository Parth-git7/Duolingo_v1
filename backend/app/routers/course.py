from fastapi import APIRouter

from app.api.deps import CurrentUser, DbSession
from app.schemas.api import PathOut
from app.services import path

router = APIRouter(tags=["course"])


@router.get("/course/path", response_model=PathOut)
def course_path(user: CurrentUser, db: DbSession):
    return path.build_path(db, user)