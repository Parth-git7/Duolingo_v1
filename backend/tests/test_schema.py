from fastapi.testclient import TestClient
from sqlalchemy import create_engine, inspect

from app.db.base import Base
import app.models  # noqa: F401
from app.main import app


def test_health():
    r = TestClient(app).get("/api/health")
    assert r.status_code == 200 and r.json()["status"] == "ok"


def test_all_tables_created():
    engine = create_engine("sqlite://")
    Base.metadata.create_all(engine)
    tables = set(inspect(engine).get_table_names())
    assert {"courses", "units", "skills", "lessons", "exercises", "users", "user_stats",
            "user_skill_progress", "lesson_attempts", "exercise_results", "daily_xp",
            "achievements", "user_achievements", "leagues", "league_memberships"} <= tables
