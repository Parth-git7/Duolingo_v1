import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select

from app.db.base import get_db
from app.main import app
from app.models import Exercise
from app.seed import seed_all



def test_me_and_path(client):
    me = client.get("/api/me").json()
    assert me["display_name"] == "Alex" and me["stats"]["streak"]["count"] == 3
    assert me["stats"]["hearts"]["hearts"] == 5 and len(me["week"]) == 7
    path = client.get("/api/course/path").json()
    skills = [s for u in path["units"] for s in u["skills"]]
    assert [s["state"] for s in skills[:3]] == ["completed", "available", "locked"]
    assert skills[0]["legendary_lesson_id"] and skills[1]["is_current"] and skills[1]["next_lesson_id"]


def test_full_lesson_over_http(client, db, solve):
    before = client.get("/api/me").json()["stats"]["total_xp"]
    skill = next(s for u in client.get("/api/course/path").json()["units"] for s in u["skills"] if s["is_current"])
    start = client.post(f"/api/lessons/{skill['next_lesson_id']}/start").json()
    for ex in start["exercises"]:
        r = client.post(f"/api/attempts/{start['attempt_id']}/answer",
                        json={"exercise_id": ex["id"], "answer": solve(db.get(Exercise, ex["id"]))})
        assert r.status_code == 200 and r.json()["correct"]
    done = client.post(f"/api/attempts/{start['attempt_id']}/complete").json()
    assert done["xp_earned"] == 15
    assert client.get("/api/me").json()["stats"]["total_xp"] == before + 15


def test_errors_are_structured(client):
    r = client.post("/api/lessons/999/start")
    assert r.status_code == 404 and r.json()["code"] == "lesson_not_found"
    assert client.post("/api/hearts/refill").json()["code"] == "hearts_full"


def test_settings_and_leaderboard_and_dev(client):
    assert client.patch("/api/me/settings", json={"dark_mode": True, "daily_goal_xp": 30}).json()["dark_mode"]
    assert client.patch("/api/me/settings", json={"daily_goal_xp": 7}).status_code == 422
    assert client.get("/api/leaderboard").json()["my_rank"] >= 1
    assert len(client.get("/api/achievements").json()) == 11
    before = client.get("/api/dev/clock").json()["today"]
    assert client.post("/api/dev/time-travel", json={"days": 2}).json()["today"] > before

def test_dev_add_xp(client):
    before = client.get("/api/me").json()["stats"]["total_xp"]
    assert client.post("/api/dev/add-xp", json={"amount": 100}).status_code == 200
    assert client.get("/api/me").json()["stats"]["total_xp"] == before + 100
    assert client.post("/api/dev/add-xp", json={"amount": 0}).status_code == 422