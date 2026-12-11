import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.exc import OperationalError

from app.core.config import get_settings
from app.core.errors import register_error_handlers
from app.db.base import SessionLocal
from app.routers import achievements, course, dev, health, hearts, leaderboard, lessons, me
from app.seed import seed_all

settings = get_settings()
log = logging.getLogger("app")


@asynccontextmanager
async def lifespan(_: FastAPI):
    if settings.auto_seed:
        try:
            with SessionLocal() as db:
                seed_all(db)  # idempotent: no-op when data already exists
        except OperationalError:
            log.warning("Tables missing - run `alembic upgrade head` first.")
    yield


app = FastAPI(title="Duolingo Clone API", version="0.2.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_methods=["*"],
    allow_headers=["*"],
)
register_error_handlers(app)

for r in (health, course, me, lessons, hearts, leaderboard, achievements):
    app.include_router(r.router, prefix="/api")
if settings.enable_dev_endpoints:
    app.include_router(dev.router, prefix="/api")