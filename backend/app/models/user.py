"""Learner identity, stats and progress."""
from datetime import date, datetime

from sqlalchemy import Boolean, Date, DateTime, Enum, ForeignKey, Index, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.clock import clock
from app.db.base import Base
from app.models.enums import AttemptStatus


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    username: Mapped[str] = mapped_column(String(50), unique=True)
    display_name: Mapped[str] = mapped_column(String(100))
    avatar: Mapped[str] = mapped_column(String(100), default="")
    daily_goal_xp: Mapped[int] = mapped_column(default=20)
    dark_mode: Mapped[bool] = mapped_column(Boolean, default=False)
    sound_on: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=clock.now)

    stats: Mapped["UserStats"] = relationship(back_populates="user", uselist=False, cascade="all, delete-orphan")


class UserStats(Base):
    """One row per user. Hearts/streak are lazily recomputed from timestamps on read."""

    __tablename__ = "user_stats"

    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    total_xp: Mapped[int] = mapped_column(default=0)
    gems: Mapped[int] = mapped_column(default=500)  # mocked currency
    streak_count: Mapped[int] = mapped_column(default=0)
    longest_streak: Mapped[int] = mapped_column(default=0)
    last_activity_date: Mapped[date | None] = mapped_column(Date, default=None)
    hearts: Mapped[int] = mapped_column(default=5)
    hearts_updated_at: Mapped[datetime] = mapped_column(DateTime, default=clock.now)
    current_course_id: Mapped[int | None] = mapped_column(ForeignKey("courses.id"), default=None)

    user: Mapped[User] = relationship(back_populates="stats")


class UserSkillProgress(Base):
    __tablename__ = "user_skill_progress"
    __table_args__ = (UniqueConstraint("user_id", "skill_id"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    skill_id: Mapped[int] = mapped_column(ForeignKey("skills.id", ondelete="CASCADE"))
    level_completed: Mapped[int] = mapped_column(default=0)  # crowns earned
    is_unlocked: Mapped[bool] = mapped_column(Boolean, default=False)


class LessonAttempt(Base):
    __tablename__ = "lesson_attempts"
    __table_args__ = (Index("ix_attempt_user_started", "user_id", "started_at"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    lesson_id: Mapped[int] = mapped_column(ForeignKey("lessons.id", ondelete="CASCADE"))
    status: Mapped[AttemptStatus] = mapped_column(
        Enum(AttemptStatus, native_enum=False, length=20), default=AttemptStatus.IN_PROGRESS
    )
    mistakes: Mapped[int] = mapped_column(default=0)
    hearts_lost: Mapped[int] = mapped_column(default=0)
    xp_earned: Mapped[int] = mapped_column(default=0)
    started_at: Mapped[datetime] = mapped_column(DateTime, default=clock.now)
    finished_at: Mapped[datetime | None] = mapped_column(DateTime, default=None)
    duration_ms: Mapped[int | None] = mapped_column(default=None)

    results: Mapped[list["ExerciseResult"]] = relationship(back_populates="attempt", cascade="all, delete-orphan")


class ExerciseResult(Base):
    __tablename__ = "exercise_results"

    id: Mapped[int] = mapped_column(primary_key=True)
    attempt_id: Mapped[int] = mapped_column(ForeignKey("lesson_attempts.id", ondelete="CASCADE"), index=True)
    exercise_id: Mapped[int] = mapped_column(ForeignKey("exercises.id", ondelete="CASCADE"), index=True)
    is_correct: Mapped[bool] = mapped_column(Boolean)
    user_answer: Mapped[str] = mapped_column(Text, default="")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=clock.now)

    attempt: Mapped[LessonAttempt] = relationship(back_populates="results")


class DailyXP(Base):
    """XP per user per day: powers daily goal, streak, weekly chart and leaderboard."""

    __tablename__ = "daily_xp"

    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    date: Mapped[date] = mapped_column(Date, primary_key=True)
    xp: Mapped[int] = mapped_column(default=0)
