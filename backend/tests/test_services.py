from datetime import date, datetime, timedelta

import pytest
from sqlalchemy import select

from app.core.clock import clock
from app.core.errors import DomainError
from app.models import Exercise, Lesson, Skill, User, UserSkillProgress, UserStats
from app.models.enums import AttemptStatus, LessonType
from app.seed import seed_all
from app.services import achievements, hearts, leaderboard, lessons, streaks
from app.services import xp as xp_svc
from app.services.answer_checker import is_correct
from app.schemas.exercise_payloads import parse_payload

NOW = datetime(2026, 1, 1, 12, 0)


# ---------- hearts ----------
def test_hearts_partial_regen():
    s = UserStats(hearts=2, hearts_updated_at=NOW - timedelta(hours=9))
    hearts.refresh(s, NOW)
    assert s.hearts == 4 and s.hearts_updated_at == NOW - timedelta(hours=1)
    assert hearts.seconds_to_next(s, NOW) == 3 * 3600


def test_hearts_cap_and_full_has_no_timer():
    s = UserStats(hearts=3, hearts_updated_at=NOW - timedelta(days=3))
    hearts.refresh(s, NOW)
    assert s.hearts == 5 and hearts.seconds_to_next(s, NOW) is None


def test_losing_first_heart_starts_timer():
    s = UserStats(hearts=5, hearts_updated_at=NOW - timedelta(days=9))
    hearts.lose_one(s, NOW)
    assert s.hearts == 4 and s.hearts_updated_at == NOW


def test_refill_with_gems(db):
    seed_all(db)
    stats = db.get(User, 1).stats
    stats.hearts = 1
    hearts.refill_with_gems(stats)
    assert stats.hearts == 5 and stats.gems == 500 - 350
    stats.hearts = 1
    with pytest.raises(DomainError) as e:
        hearts.refill_with_gems(stats)
    assert e.value.code == "not_enough_gems"


# ---------- streaks / xp ----------
TODAY = date(2026, 1, 10)


def _stats(last, streak=3):
    return UserStats(streak_count=streak, longest_streak=streak, last_activity_date=last)


def test_streak_rules():
    s = _stats(TODAY)
    streaks.register_activity(s, TODAY)
    assert s.streak_count == 3
    s = _stats(TODAY - timedelta(days=1))
    streaks.register_activity(s, TODAY)
    assert s.streak_count == 4 and s.longest_streak == 4
    s = _stats(TODAY - timedelta(days=3))
    assert streaks.effective(s, TODAY) == 0
    streaks.register_activity(s, TODAY)
    assert s.streak_count == 1 and s.longest_streak == 3


def test_lesson_xp():
    assert xp_svc.lesson_xp(LessonType.NORMAL, 0) == (10, 5)
    assert xp_svc.lesson_xp(LessonType.NORMAL, 2) == (10, 0)
    assert xp_svc.lesson_xp(LessonType.LEGENDARY, 0) == (20, 5)


# ---------- answer checking ----------
@pytest.mark.parametrize("ptype,payload,answer,expected", [
    ("multiple_choice", {"prompt": "x", "options": ["a", "b"], "answer": "a"}, "a", True),
    ("multiple_choice", {"prompt": "x", "options": ["a", "b"], "answer": "a"}, "b", False),
    ("type_answer", {"prompt": "x", "source": "s", "direction": "to_target", "answers": ["¿Cómo estás?"]},
     "como estas", True),
    ("type_answer", {"prompt": "x", "source": "s", "direction": "to_target", "answers": ["Hola"]}, "adios", False),
    ("match_pairs", {"pairs": [{"left": "a", "right": "1"}, {"left": "b", "right": "2"}, {"left": "c", "right": "3"}]},
     [{"left": "c", "right": "3"}, {"left": "a", "right": "1"}, {"left": "b", "right": "2"}], True),
    ("match_pairs", {"pairs": [{"left": "a", "right": "1"}, {"left": "b", "right": "2"}, {"left": "c", "right": "3"}]},
     [{"left": "a", "right": "2"}, {"left": "b", "right": "1"}, {"left": "c", "right": "3"}], False),
])
def test_is_correct(ptype, payload, answer, expected):
    assert is_correct(parse_payload(ptype, payload), answer) is expected


# ---------- lesson loop ----------
def _lesson(db, skill_title, level):
    return db.scalar(select(Lesson).join(Skill).where(Skill.title == skill_title, Lesson.level == level))


def _play_perfect(db, user, lesson, solve):
    out = lessons.start(db, user, lesson.id)
    for ex in db.scalars(select(Exercise).where(Exercise.lesson_id == lesson.id)):
        assert lessons.answer(db, user, out["attempt_id"], ex.id, solve(ex))["correct"]
    return out["attempt_id"]


def test_start_hides_answers_and_respects_level_lock(db):
    seed_all(db)
    user = db.get(User, 1)
    out = lessons.start(db, user, _lesson(db, "Food", 2).id)
    assert len(out["exercises"]) >= 10
    assert all("answer" not in e and "answers" not in e for e in out["exercises"])
    with pytest.raises(DomainError) as e:  # Food has 1 crown, so level 3 is locked
        lessons.start(db, user, _lesson(db, "Food", 3).id)
    assert e.value.code == "lesson_locked"
    with pytest.raises(DomainError) as e:
        lessons.start(db, user, _lesson(db, "Verbs", 1).id)
    assert e.value.code == "skill_locked"


def test_perfect_lesson_awards_xp_streak_and_progress(db, solve):
    seed_all(db)
    user = db.get(User, 1)
    before = user.stats.total_xp
    lesson = _lesson(db, "Food", 2)
    attempt_id = _play_perfect(db, user, lesson, solve)
    res = lessons.complete(db, user, attempt_id)
    assert res["xp_earned"] == 15 and res["mistakes"] == 0 and res["accuracy"] == 100
    assert res["total_xp"] == before + 15
    assert res["streak"] == {"count": 4, "longest": 5, "extended_today": True}  # demo streak was 3, last active yesterday
    assert res["skill"]["level_completed"] == 2 and not res["skill"]["skill_completed"]
    assert res["daily_goal"]["xp_today"] == 15 and not res["goal_reached_now"]
    with pytest.raises(DomainError) as e:  # cannot complete twice
        lessons.complete(db, user, attempt_id)
    assert e.value.code == "attempt_closed"


def test_wrong_answers_cost_hearts_and_fail_lesson(db):
    seed_all(db)
    user = db.get(User, 1)
    out = lessons.start(db, user, _lesson(db, "Food", 2).id)
    ex = out["exercises"][0]
    for left in (4, 3, 2, 1):
        res = lessons.answer(db, user, out["attempt_id"], ex["id"], "zzz")
        assert not res["correct"] and res["hearts"]["hearts"] == left and not res["lesson_failed"]
    res = lessons.answer(db, user, out["attempt_id"], ex["id"], "zzz")
    assert res["lesson_failed"] and res["hearts"]["hearts"] == 0
    with pytest.raises(DomainError) as e:
        lessons.start(db, user, _lesson(db, "Food", 2).id)
    assert e.value.code == "out_of_hearts"
    clock.advance(hours=4)  # one heart regenerates
    assert lessons.start(db, user, _lesson(db, "Food", 2).id)["hearts"]["hearts"] == 1


def test_incomplete_lesson_cannot_complete(db):
    seed_all(db)
    user = db.get(User, 1)
    out = lessons.start(db, user, _lesson(db, "Food", 2).id)
    with pytest.raises(DomainError) as e:
        lessons.complete(db, user, out["attempt_id"])
    assert e.value.code == "lesson_incomplete"


def test_finishing_last_crown_unlocks_next_skill(db, solve):
    seed_all(db)
    user = db.get(User, 1)
    food, animals = (db.scalar(select(Skill).where(Skill.title == t)) for t in ("Food", "Animals"))
    db.scalar(select(UserSkillProgress).where(UserSkillProgress.skill_id == food.id)).level_completed = 2
    attempt_id = _play_perfect(db, user, _lesson(db, "Food", 3), solve)
    res = lessons.complete(db, user, attempt_id)
    assert res["skill"]["skill_completed"] and res["skill"]["unlocked_skill_id"] == animals.id
    assert db.scalar(select(UserSkillProgress).where(UserSkillProgress.skill_id == animals.id)).is_unlocked


def test_legendary_fails_on_first_mistake(db):
    seed_all(db)
    user = db.get(User, 1)
    legendary = _lesson(db, "Greetings", 4)
    out = lessons.start(db, user, legendary.id)
    assert out["time_limit_seconds"] == 240
    res = lessons.answer(db, user, out["attempt_id"], out["exercises"][0]["id"], "zzz")
    assert res["lesson_failed"] and res["hearts"]["hearts"] == 4


def test_legendary_time_limit(db):
    seed_all(db)
    user = db.get(User, 1)
    out = lessons.start(db, user, _lesson(db, "Greetings", 4).id)
    clock.advance(hours=1)
    with pytest.raises(DomainError) as e:
        lessons.answer(db, user, out["attempt_id"], out["exercises"][0]["id"], "x")
    assert e.value.code == "time_up"
    assert db.get(lessons.LessonAttempt, out["attempt_id"]).status == AttemptStatus.FAILED


# ---------- social ----------
def test_achievements_unlock_on_threshold(db, solve):
    seed_all(db)
    user = db.get(User, 1)
    attempt_id = _play_perfect(db, user, _lesson(db, "Food", 2), solve)
    res = lessons.complete(db, user, attempt_id)
    assert "xp_100" not in {a["code"] for a in res["new_achievements"]}  
    listed = {a["code"]: a for a in achievements.list_for_user(db, 1, user.stats, clock.today())}
    assert listed["lessons_1"]["unlocked"] and listed["xp_100"]["progress"] == user.stats.total_xp


def test_leaderboard_rolls_over_to_new_week(db):
    seed_all(db)
    user = db.get(User, 1)
    first = leaderboard.standings(db, user, clock.today())
    assert len(first["entries"]) == 15 and first["league"]["name"] == "Bronze"
    clock.advance(days=7)
    second = leaderboard.standings(db, user, clock.today())
    assert second["week_start"] > first["week_start"] and len(second["entries"]) == 15
    assert sum(e["is_me"] for e in second["entries"]) == 1

def test_top_five_promoted_with_rivals_then_stays(db):
    seed_all(db)
    user = db.get(User, 1)
    xp_svc.add_xp(db, user, user.stats, 500, clock.today())  # beats every seeded rival
    db.commit()

    clock.advance(days=7)
    up = leaderboard.standings(db, user, clock.today())
    assert up["league"]["name"] == "Silver" and up["promoted_from"] == "Bronze"
    assert len(up["entries"]) == 15 and sum(e["is_me"] for e in up["entries"]) == 1

    clock.advance(days=7)  # earned nothing in Silver: stays, and the banner is gone
    again = leaderboard.standings(db, user, clock.today())
    assert again["league"]["name"] == "Silver" and again["promoted_from"] is None