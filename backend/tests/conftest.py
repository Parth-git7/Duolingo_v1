import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

import app.models  # noqa: F401
from app.core.clock import clock
from app.db.base import Base
from app.schemas.exercise_payloads import MatchPairs, parse_payload
from fastapi.testclient import TestClient
from app.db.base import get_db
from app.main import app
from app.seed import seed_all

@pytest.fixture()
def db():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    with sessionmaker(bind=engine, expire_on_commit=False)() as session:
        yield session


@pytest.fixture(autouse=True)
def _reset_clock():
    clock.reset()
    yield
    clock.reset()


def _solve(exercise):
    p = parse_payload(exercise.type.value, exercise.payload)
    if isinstance(p, MatchPairs):
        return [q.model_dump() for q in p.pairs]
    return p.answer if hasattr(p, "answer") else p.answers[0]


@pytest.fixture()
def solve():
    return _solve

@pytest.fixture()
def client(db):
    seed_all(db)
    app.dependency_overrides[get_db] = lambda: db
    yield TestClient(app)
    app.dependency_overrides.clear()