"""Import every model so Alembic / metadata.create_all see them."""
from app.models.content import Course, Exercise, Lesson, Skill, Unit
from app.models.gamification import Achievement, League, LeagueMembership, UserAchievement
from app.models.user import DailyXP, ExerciseResult, LessonAttempt, User, UserSkillProgress, UserStats

__all__ = [
    "Course", "Unit", "Skill", "Lesson", "Exercise",
    "User", "UserStats", "UserSkillProgress", "LessonAttempt", "ExerciseResult", "DailyXP",
    "Achievement", "UserAchievement", "League", "LeagueMembership",
]
