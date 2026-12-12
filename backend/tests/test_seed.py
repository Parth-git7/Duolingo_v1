from collections import Counter

import pytest
from pydantic import ValidationError
from sqlalchemy import func, select

from app.core.text import normalize
from app.models import (Achievement, Course, DailyXP, Exercise, League, LeagueMembership, Lesson, Skill, Unit, User,
                        UserSkillProgress)
from app.models.enums import ExerciseType, LessonType
from app.schemas.exercise_payloads import parse_payload
from app.seed import reset_all, seed_all


def count(db, model):
    return db.scalar(select(func.count()).select_from(model))


def test_seed_shape(db):
    seed_all(db)
    assert count(db, Course) == 1 and count(db, Unit) == 3 and count(db, Skill) == 15
    assert count(db, Lesson) == 60  # 3 crowns + 1 legendary per skill
    assert db.scalar(select(func.count()).select_from(Lesson).where(Lesson.type == LessonType.LEGENDARY)) == 15
    assert count(db, League) == 10 and count(db, Achievement) == 11
    assert count(db, LeagueMembership) == 15  # demo + 14 rivals
    assert db.get(User, 1).username == "learner"  # matches DEFAULT_USER_ID


def test_seed_is_idempotent(db):
    seed_all(db)
    before = (count(db, Exercise), count(db, User), count(db, Achievement))
    seed_all(db)
    assert (count(db, Exercise), count(db, User), count(db, Achievement)) == before


def test_every_payload_valid_and_all_types_present(db):
    seed_all(db)
    types = Counter()
    for ex in db.scalars(select(Exercise)):
        p = parse_payload(ex.type.value, ex.payload)  # raises if invalid
        assert "answer" not in p.public() and "answers" not in p.public()
        types[ex.type] += 1
    assert set(types) == set(ExerciseType)


def test_lessons_have_sensible_length(db):
    seed_all(db)
    for lesson in db.scalars(select(Lesson)):
        assert 10 <= len(lesson.exercises) <= 12


def test_demo_progress_consistent(db):
    seed_all(db)
    stats = db.get(User, 1).stats
    assert stats.total_xp == db.scalar(select(func.sum(DailyXP.xp)).where(DailyXP.user_id == 1))
    unlocked = db.scalar(select(func.count()).select_from(UserSkillProgress)
                         .where(UserSkillProgress.user_id == 1, UserSkillProgress.is_unlocked))
    assert unlocked == 2


def test_reset_then_reseed(db):
    seed_all(db)
    reset_all(db)
    assert count(db, User) == 0
    seed_all(db)
    assert count(db, User) == 15


def test_bad_payloads_rejected():
    with pytest.raises(ValidationError):  # answer not in options
        parse_payload("multiple_choice", {"prompt": "x", "options": ["a", "b"], "answer": "c"})
    with pytest.raises(ValidationError):  # word bank cannot build the answer
        parse_payload("translate_word_bank", {"source": "x", "direction": "to_target",
                                              "word_bank": ["a", "b"], "answers": ["a c"]})
    with pytest.raises(ValidationError):  # two blanks
        parse_payload("fill_blank", {"sentence": "___ ___", "translation": "x", "options": ["a", "b"], "answer": "a"})


def test_normalize():
    assert normalize("¿Cómo estás?") == normalize("como estas") == "como estas"
    assert normalize("¿Cómo estás?", accents=True) == "cómo estás"
