"""Request/response models for the REST API."""
from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class HeartsOut(BaseModel):
    hearts: int
    max_hearts: int
    next_heart_in_seconds: int | None


class StreakOut(BaseModel):
    count: int
    longest: int
    extended_today: bool


class DailyGoalOut(BaseModel):
    xp_today: int
    goal: int
    reached: bool


class WeekDayOut(BaseModel):
    day: date
    label: str
    xp: int
    goal_met: bool
    is_today: bool


class StatsOut(BaseModel):
    total_xp: int
    gems: int
    streak: StreakOut
    hearts: HeartsOut
    daily_goal: DailyGoalOut


class CourseBrief(BaseModel):
    id: int
    title: str
    flag: str


class MeOut(BaseModel):
    id: int
    username: str
    display_name: str
    avatar: str
    daily_goal_xp: int
    dark_mode: bool
    sound_on: bool
    joined_at: datetime
    course: CourseBrief | None
    stats: StatsOut
    week: list[WeekDayOut]


class SettingsIn(BaseModel):
    daily_goal_xp: Literal[10, 20, 30, 50] | None = None
    dark_mode: bool | None = None
    sound_on: bool | None = None


# ---- path ----
class SkillNodeOut(BaseModel):
    id: int
    position: int
    title: str
    icon: str
    state: Literal["locked", "available", "completed"]
    level_completed: int
    total_levels: int
    is_current: bool
    next_lesson_id: int | None
    legendary_lesson_id: int | None


class UnitOut(BaseModel):
    id: int
    position: int
    title: str
    description: str
    color: str
    completed_skills: int
    skills: list[SkillNodeOut]


class PathOut(BaseModel):
    course: CourseBrief
    units: list[UnitOut]


# ---- lesson loop ----
class LessonBrief(BaseModel):
    id: int
    level: int
    type: str
    skill_id: int
    skill_title: str


class ExerciseOut(BaseModel):
    """Common fields + the type-specific `public()` view (extra keys allowed)."""
    model_config = ConfigDict(extra="allow")
    id: int
    position: int
    type: str
    audio_text: str | None


class StartOut(BaseModel):
    attempt_id: int
    lesson: LessonBrief
    hearts: HeartsOut
    time_limit_seconds: int | None
    exercises: list[ExerciseOut]


class PairIn(BaseModel):
    left: str
    right: str


class AnswerIn(BaseModel):
    exercise_id: int
    answer: str | list[PairIn]


class AnswerOut(BaseModel):
    correct: bool
    correct_answer: str
    lesson_failed: bool
    hearts: HeartsOut


class SkillProgressOut(BaseModel):
    skill_id: int
    level_completed: int
    total_levels: int
    skill_completed: bool
    unlocked_skill_id: int | None


class AchievementOut(BaseModel):
    code: str
    title: str
    description: str
    icon: str
    tier: int


class CompleteOut(BaseModel):
    xp_earned: int
    base_xp: int
    bonus_xp: int
    mistakes: int
    accuracy: int
    duration_ms: int
    total_xp: int
    gems: int
    streak: StreakOut
    daily_goal: DailyGoalOut
    goal_reached_now: bool
    skill: SkillProgressOut
    new_achievements: list[AchievementOut]
    hearts: HeartsOut


class FailOut(BaseModel):
    status: str
    hearts: HeartsOut


# ---- hearts / social ----
class RefillOut(BaseModel):
    hearts: HeartsOut
    gems: int


class LeagueBrief(BaseModel):
    name: str
    tier: int


class LeaderboardEntry(BaseModel):
    rank: int
    user_id: int
    display_name: str
    avatar: str
    weekly_xp: int
    is_me: bool


class LeaderboardOut(BaseModel):
    league: LeagueBrief
    week_start: date
    days_left: int
    promotion_zone: int
    promoted_from: str | None = None
    my_rank: int
    entries: list[LeaderboardEntry]


class AchievementStatus(AchievementOut):
    progress: int
    threshold: int
    unlocked: bool
    unlocked_at: datetime | None


# ---- dev ----
class TimeTravelIn(BaseModel):
    days: int = 0
    hours: int = 0


class ClockOut(BaseModel):
    now: datetime
    today: date

class ExplainIn(BaseModel):
    exercise_id: int


class ExplainOut(BaseModel):
    explanation: str
    cached: bool
    remaining: int

class AddXpIn(BaseModel):
    amount: int = Field(default=100, gt=0, le=1000)