import pytest

from app.core.config import get_settings
from app.services import explain as explain_svc


@pytest.fixture(autouse=True)
def _fresh_state(monkeypatch):
    explain_svc.reset_state()
    s = get_settings()
    monkeypatch.setattr(s, "openai_api_key", "test-key")
    monkeypatch.setattr(s, "explain_max_per_attempt", 2)
    yield
    explain_svc.reset_state()


def _start(client):
    path = client.get("/api/course/path").json()
    skill = next(s for u in path["units"] for s in u["skills"] if s["is_current"])
    return client.post(f"/api/lessons/{skill['next_lesson_id']}/start").json()


def _answer_wrong(client, start, i):
    ex_id = start["exercises"][i]["id"]
    client.post(f"/api/attempts/{start['attempt_id']}/answer", json={"exercise_id": ex_id, "answer": "zzz"})
    return ex_id


def _explain(client, start, ex_id):
    return client.post(f"/api/attempts/{start['attempt_id']}/explain", json={"exercise_id": ex_id})


def test_unavailable_without_key(client, monkeypatch):
    monkeypatch.setattr(get_settings(), "openai_api_key", "")
    start = _start(client)
    ex_id = _answer_wrong(client, start, 0)
    r = _explain(client, start, ex_id)
    assert r.status_code == 503 and r.json()["code"] == "explain_unavailable"


def test_cannot_explain_unanswered_exercise(client):
    start = _start(client)
    r = _explain(client, start, start["exercises"][0]["id"])  # never answered: must not leak the solution
    assert r.status_code == 409 and r.json()["code"] == "nothing_to_explain"


def test_explains_wrong_answer_and_caches(client, monkeypatch):
    calls = []
    monkeypatch.setattr(explain_svc, "_ask_llm", lambda system, user: calls.append(user) or "Because reasons.")
    start = _start(client)
    ex_id = _answer_wrong(client, start, 0)

    first = _explain(client, start, ex_id).json()
    assert first == {"explanation": "Because reasons.", "cached": False, "remaining": 1}
    assert "<learner_answer>zzz</learner_answer>" in calls[0]

    again = _explain(client, start, ex_id).json()
    assert again["cached"] is True and len(calls) == 1  # no second OpenAI call


def test_per_attempt_limit(client, monkeypatch):
    monkeypatch.setattr(explain_svc, "_ask_llm", lambda system, user: "ok")
    start = _start(client)
    ids = [_answer_wrong(client, start, i) for i in range(3)]
    assert _explain(client, start, ids[0]).status_code == 200
    assert _explain(client, start, ids[1]).status_code == 200
    r = _explain(client, start, ids[2])
    assert r.status_code == 429 and r.json()["code"] == "explain_limit"