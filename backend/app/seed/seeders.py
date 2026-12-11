"""Idempotent seeders. `seed_all` is safe to call on every startup."""
import random
from datetime import timedelta

from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session

from app.core.clock import clock
from app.db.base import Base
from app.models import (Achievement, Course, DailyXP, Exercise, League, LeagueMembership, Lesson, LessonAttempt,
                        Skill, Unit, User, UserAchievement, UserSkillProgress, UserStats)
from app.models.enums import AttemptStatus, LessonType
from app.schemas.exercise_payloads import parse_payload
from app.seed import content_data as data
from app.seed.exercise_factory import build_lesson

CROWN_LEVELS = 3                 # normal lessons per skill (levels 1..3)
LEGENDARY_LEVEL = CROWN_LEVELS + 1  # legendary challenge = the lesson at level 4
DEMO_USERNAME = "learner"


def seed_course(db: Session) -> Course | None:
    if db.scalar(select(func.count(Course.id))):
        return None
    course = Course(**data.COURSE)
    db.add(course)
    for u_pos, u in enumerate(data.UNITS, start=1):
        unit = Unit(position=u_pos, title=u["title"], description=u["description"], color=u["color"])
        course.units.append(unit)
        for s_pos, s in enumerate(u["skills"], start=1):
            skill = Skill(position=s_pos, title=s["title"], icon=s["icon"], total_levels=CROWN_LEVELS)
            unit.skills.append(skill)
            for level in range(1, LEGENDARY_LEVEL + 1):
                lesson = Lesson(level=level, position=1,
                                type=LessonType.LEGENDARY if level == LEGENDARY_LEVEL else LessonType.NORMAL)
                skill.lessons.append(lesson)
                rng = random.Random(f"{s['title']}-{level}")  # deterministic content
                for pos, spec in enumerate(build_lesson(s["words"], s["phrases"], level, rng), start=1):
                    parse_payload(spec.type.value, spec.payload)  # fail loudly on bad content
                    lesson.exercises.append(Exercise(position=pos, type=spec.type, payload=spec.payload,
                                                     audio_text=spec.audio_text))
    db.flush()
    return course


def seed_leagues(db: Session) -> None:
    existing = set(db.scalars(select(League.name)))
    for tier, name in enumerate(data.LEAGUES, start=1):
        if name not in existing:
            db.add(League(name=name, tier=tier))
    db.flush()


def seed_achievements(db: Session) -> None:
    existing = set(db.scalars(select(Achievement.code)))
    for code, title, desc, icon, metric, threshold, tier in data.ACHIEVEMENTS:
        if code not in existing:
            db.add(Achievement(code=code, title=title, description=desc, icon=icon,
                               metric=metric, threshold=threshold, tier=tier))
    db.flush()


def seed_demo_data(db: Session, course: Course) -> None:
    """Demo learner with a little history + leaderboard rivals."""
    if db.scalar(select(User).where(User.username == DEMO_USERNAME)):
        return
    now, today = clock.now(), clock.today()
    week_start = today - timedelta(days=today.weekday())
    bronze = db.scalar(select(League).where(League.name == "Bronze"))

    skills = [s for u in course.units for s in u.skills]   # path order
    lesson_of = lambda skill, level: next(l for l in skill.lessons if l.level == level)  # noqa: E731

    # history: (days ago, skill index, level, xp, mistakes)
    history = [(3, 0, 1, 15, 0), (3, 0, 2, 10, 2), (2, 0, 3, 15, 0), (1, 1, 1, 10, 1)]
    xp_by_day: dict = {}
    for days_ago, si, level, xp, mistakes in history:
        xp_by_day[today - timedelta(days=days_ago)] = xp_by_day.get(today - timedelta(days=days_ago), 0) + xp
    total_xp = sum(h[3] for h in history)

    user = User(username=DEMO_USERNAME, display_name="Alex", avatar="avatar_0", daily_goal_xp=20)
    user.stats = UserStats(total_xp=total_xp, gems=500, streak_count=3, longest_streak=5,
                           last_activity_date=today - timedelta(days=1), hearts=5, hearts_updated_at=now,
                           current_course_id=course.id)
    db.add(user)
    db.flush()  # user.id == 1 on a fresh DB (matches DEFAULT_USER_ID)

    # progress: skill 1 done (3 crowns), skill 2 started, rest locked
    for i, skill in enumerate(skills):
        db.add(UserSkillProgress(user_id=user.id, skill_id=skill.id,
                                 level_completed={0: CROWN_LEVELS, 1: 1}.get(i, 0), is_unlocked=i <= 1))
    for days_ago, si, level, xp, mistakes in history:
        t = now - timedelta(days=days_ago)
        db.add(LessonAttempt(user_id=user.id, lesson_id=lesson_of(skills[si], level).id, status=AttemptStatus.PASSED,
                             mistakes=mistakes, hearts_lost=mistakes, xp_earned=xp, started_at=t,
                             finished_at=t + timedelta(minutes=4), duration_ms=240_000))
    for d, xp in xp_by_day.items():
        db.add(DailyXP(user_id=user.id, date=d, xp=xp))

    achv = {a.code: a.id for a in db.scalars(select(Achievement))}
    for code in ("lessons_1", "perfect_1", "streak_3"):
        db.add(UserAchievement(user_id=user.id, achievement_id=achv[code], unlocked_at=now))

    weekly = sum(xp for d, xp in xp_by_day.items() if d >= week_start)
    db.add(LeagueMembership(user_id=user.id, league_id=bronze.id, week_start=week_start, weekly_xp=weekly))

    for i, (name, xp) in enumerate(data.RIVALS, start=1):
        rival = User(username=f"rival_{i}", display_name=name, avatar=f"avatar_{i}")
        rival.stats = UserStats(total_xp=xp * 3, streak_count=i % 7, longest_streak=i % 7 + 2, hearts_updated_at=now)
        db.add(rival)
        db.flush()
        db.add(LeagueMembership(user_id=rival.id, league_id=bronze.id, week_start=week_start, weekly_xp=xp))
    db.flush()


def seed_all(db: Session) -> None:
    seed_leagues(db)
    seed_achievements(db)
    course = seed_course(db) or db.scalars(select(Course)).first()
    seed_demo_data(db, course)
    db.commit()


def reset_all(db: Session) -> None:
    """Wipe every table's rows (keeps schema) -- dev only."""
    for table in reversed(Base.metadata.sorted_tables):
        db.execute(delete(table))
    db.commit()
    db.expunge_all()  # drop stale ORM objects after the bulk delete
