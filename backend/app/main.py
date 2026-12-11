import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.exc import OperationalError

from app.core.config import get_settings
from app.db.base import SessionLocal
from app.routers import health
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


app = FastAPI(title="Duolingo Clone API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api")
