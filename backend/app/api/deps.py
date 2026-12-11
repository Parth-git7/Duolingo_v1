"""Shared FastAPI dependencies."""
from typing import Annotated

from fastapi import Depends, Header, HTTPException
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.db.base import get_db
from app.models import User

DbSession = Annotated[Session, Depends(get_db)]


def get_current_user(db: DbSession, x_user_id: Annotated[int | None, Header()] = None) -> User:
    """Simplified auth: header X-User-Id, falling back to the default learner."""
    user_id = x_user_id or get_settings().default_user_id
    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(status_code=404, detail="User not found (did you run the seed?)")
    return user


CurrentUser = Annotated[User, Depends(get_current_user)]
