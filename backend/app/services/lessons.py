"""Lesson attempt lifecycle: start -> answer* -> complete | fail. All mutations commit here."""
import json

from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.core.clock import clock
from app.core.config import get_settings
from app.core.errors import DomainError
from app.models import Exercise, ExerciseResult, Lesson, LessonAttempt, Skill, Unit, User, UserSkillProgress
from app.models.enums import AttemptStatus, LessonType
from app.schemas.exercise_payloads import parse_payload
from app.services import achievements, hearts, streaks
from app.services import xp as xp_svc
from app.services.answer_checker import Answer, display_answer, is_correct

TIME_GRACE_SECONDS = 5


# ---------- helpers ----------
def _progress(db: Session, user_id: int, skill_id: int) -> UserSkillProgress | None:
    return db.scalar(select(UserSkillProgress).where(
        UserSkillProgress.user_id == user_id, UserSkillProgress.skill_id == skill_id))


def _load_attempt(db: Session, user: User, attempt_id: int) -> LessonAttempt:
    attempt = db.get(LessonAttempt, attempt_id)
    if attempt is None or attempt.user_id != user.id:
        raise DomainError("attempt_not_found", "Attempt not found", 404)
    return attempt


def _require_active(attempt: LessonAttempt) -> None:
    if attempt.status != AttemptStatus.IN_PROGRESS:
        raise DomainError("attempt_closed", "This attempt is already finished", 409)


def _close(attempt: LessonAttempt, status: AttemptStatus) -> None:
    attempt.status, attempt.finished_at = status, clock.now()


def _time_limit(lesson: Lesson) -> int | None:
    return get_settings().legendary_time_limit_seconds if lesson.type == LessonType.LEGENDARY else None


def _enforce_time_limit(db: Session, attempt: LessonAttempt, lesson: Lesson) -> None:
    limit = _time_limit(lesson)
    if limit and (clock.now() - attempt.started_at).total_seconds() > limit + TIME_GRACE_SECONDS:
        _close(attempt, AttemptStatus.FAILED)
        db.commit()  # persist before raising: the request session is rolled back on error
        raise DomainError("time_up", "Time is up", 409)


def _unlock_next(db: Session, user_id: int, skill: Skill) -> int | None:
    path = list(db.scalars(select(Skill).join(Unit).where(Unit.course_id == skill.unit.course_id)
                           .order_by(Unit.position, Skill.position)))
    idx = next(i for i, s in enumerate(path) if s.id == skill.id)
    if idx + 1 >= len(path):
        return None
    nxt = path[idx + 1]
    row = _progress(db, user_id, nxt.id)
    if row is None:
        db.add(UserSkillProgress(user_id=user_id, skill_id=nxt.id, level_completed=0, is_unlocked=True))
    elif row.is_unlocked:
        return None
    else:
        row.is_unlocked = True
    return nxt.id


# ---------- use cases ----------
def start(db: Session, user: User, lesson_id: int) -> dict:
    lesson = db.get(Lesson, lesson_id)
    if lesson is None:
        raise DomainError("lesson_not_found", "Lesson not found", 404)
    progress = _progress(db, user.id, lesson.skill_id)
    if progress is None or not progress.is_unlocked:
        raise DomainError("skill_locked", "This skill is locked", 403)
    if lesson.level > progress.level_completed + 1:
        raise DomainError("lesson_locked", "Finish the previous level first", 403)

    stats = user.stats
    hearts.refresh(stats)
    if stats.hearts == 0:
        raise DomainError("out_of_hearts", "You have no hearts left", 403)

    db.execute(update(LessonAttempt)  # abandon stale attempts (closed tab, crash)
               .where(LessonAttempt.user_id == user.id, LessonAttempt.status == AttemptStatus.IN_PROGRESS)
               .values(status=AttemptStatus.FAILED, finished_at=clock.now()))
    attempt = LessonAttempt(user_id=user.id, lesson_id=lesson.id)
    db.add(attempt)
    db.commit()

    skill = db.get(Skill, lesson.skill_id)
    exercises = [{"id": e.id, "position": e.position, "audio_text": e.audio_text,
                  **parse_payload(e.type.value, e.payload).public()} for e in lesson.exercises]
    return {"attempt_id": attempt.id,
            "lesson": {"id": lesson.id, "level": lesson.level, "type": lesson.type.value,
                       "skill_id": skill.id, "skill_title": skill.title},
            "hearts": hearts.snapshot(stats), "time_limit_seconds": _time_limit(lesson),
            "exercises": exercises}


def answer(db: Session, user: User, attempt_id: int, exercise_id: int, given: Answer) -> dict:
    attempt = _load_attempt(db, user, attempt_id)
    _require_active(attempt)
    lesson = db.get(Lesson, attempt.lesson_id)
    _enforce_time_limit(db, attempt, lesson)

    exercise = db.get(Exercise, exercise_id)
    if exercise is None or exercise.lesson_id != lesson.id:
        raise DomainError("bad_exercise", "Exercise does not belong to this lesson", 400)

    payload = parse_payload(exercise.type.value, exercise.payload)
    correct = is_correct(payload, given)
    db.add(ExerciseResult(attempt_id=attempt.id, exercise_id=exercise.id, is_correct=correct,
                          user_answer=given if isinstance(given, str) else json.dumps(given)))

    stats, failed = user.stats, False
    hearts.refresh(stats)
    if not correct:
        attempt.mistakes += 1
        attempt.hearts_lost += 1
        hearts.lose_one(stats)
        if stats.hearts == 0 or lesson.type == LessonType.LEGENDARY:  # legendary: one mistake ends it
            _close(attempt, AttemptStatus.FAILED)
            failed = True
    db.commit()
    return {"correct": correct, "correct_answer": display_answer(payload), "lesson_failed": failed,
            "hearts": hearts.snapshot(stats)}


def complete(db: Session, user: User, attempt_id: int) -> dict:
    s = get_settings()
    attempt = _load_attempt(db, user, attempt_id)
    _require_active(attempt)
    lesson = db.get(Lesson, attempt.lesson_id)
    _enforce_time_limit(db, attempt, lesson)

    needed = set(db.scalars(select(Exercise.id).where(Exercise.lesson_id == lesson.id)))
    solved = set(db.scalars(select(ExerciseResult.exercise_id).where(
        ExerciseResult.attempt_id == attempt.id, ExerciseResult.is_correct.is_(True))))
    if needed - solved:
        raise DomainError("lesson_incomplete", "Answer every exercise correctly first", 409)

    now, today, stats = clock.now(), clock.today(), user.stats
    base, bonus = xp_svc.lesson_xp(lesson.type, attempt.mistakes)
    earned = base + bonus
    first_today = stats.last_activity_date != today
    xp_before = xp_svc.xp_on(db, user.id, today)

    streaks.register_activity(stats, today)
    xp_svc.add_xp(db, user, stats, earned, today)
    stats.gems += s.lesson_gems_reward
    _close(attempt, AttemptStatus.PASSED)
    attempt.xp_earned = earned
    attempt.duration_ms = int((now - attempt.started_at).total_seconds() * 1000)

    skill, progress = db.get(Skill, lesson.skill_id), _progress(db, user.id, lesson.skill_id)
    skill_done, unlocked_id = False, None
    if lesson.type == LessonType.NORMAL and lesson.level == progress.level_completed + 1:
        progress.level_completed = lesson.level
        if progress.level_completed >= skill.total_levels:
            skill_done, unlocked_id = True, _unlock_next(db, user.id, skill)

    db.flush()
    new_achievements = achievements.check_new(db, user.id, stats)
    db.commit()

    goal, xp_today = user.daily_goal_xp, xp_before + earned
    return {
        "xp_earned": earned, "base_xp": base, "bonus_xp": bonus, "mistakes": attempt.mistakes,
        "accuracy": round(100 * len(needed) / (len(needed) + attempt.mistakes)),
        "duration_ms": attempt.duration_ms, "total_xp": stats.total_xp, "gems": stats.gems,
        "streak": {"count": stats.streak_count, "longest": stats.longest_streak, "extended_today": first_today},
        "daily_goal": {"xp_today": xp_today, "goal": goal, "reached": xp_today >= goal},
        "goal_reached_now": xp_before < goal <= xp_today,
        "skill": {"skill_id": skill.id, "level_completed": progress.level_completed,
                  "total_levels": skill.total_levels, "skill_completed": skill_done,
                  "unlocked_skill_id": unlocked_id},
        "new_achievements": [{"code": a.code, "title": a.title, "description": a.description,
                              "icon": a.icon, "tier": a.tier} for a in new_achievements],
        "hearts": hearts.snapshot(stats),
    }


def fail(db: Session, user: User, attempt_id: int) -> dict:
    """Quit or out-of-hearts. Idempotent; quitting itself costs nothing."""
    attempt = _load_attempt(db, user, attempt_id)
    if attempt.status == AttemptStatus.IN_PROGRESS:
        _close(attempt, AttemptStatus.FAILED)
    hearts.refresh(user.stats)
    db.commit()
    return {"status": attempt.status.value, "hearts": hearts.snapshot(user.stats)}