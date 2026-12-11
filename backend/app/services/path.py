"""Builds the learning path: units -> skills with lock/unlock state and the next lesson to play."""
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.errors import DomainError
from app.models import Course, Skill, Unit, User, UserSkillProgress
from app.models.enums import LessonType


def build_path(db: Session, user: User) -> dict:
    course_id = user.stats.current_course_id
    course = db.get(Course, course_id) if course_id else db.scalar(select(Course).limit(1))
    if course is None:
        raise DomainError("no_course", "No course available (did you run the seed?)", 404)

    units = db.scalars(select(Unit).where(Unit.course_id == course.id).order_by(Unit.position)
                       .options(selectinload(Unit.skills).selectinload(Skill.lessons))).all()
    progress = {p.skill_id: p for p in db.scalars(
        select(UserSkillProgress).where(UserSkillProgress.user_id == user.id))}

    current_taken, out_units = False, []
    for unit in units:
        nodes = []
        for skill in unit.skills:
            p = progress.get(skill.id)
            unlocked = bool(p and p.is_unlocked)
            done = p.level_completed if p else 0
            completed = unlocked and done >= skill.total_levels
            state = "completed" if completed else "available" if unlocked else "locked"
            is_current = state == "available" and not current_taken
            current_taken = current_taken or is_current
            by_level = {lesson.level: lesson.id for lesson in skill.lessons}
            legendary = next((l.id for l in skill.lessons if l.type == LessonType.LEGENDARY), None)
            nodes.append({
                "id": skill.id, "position": skill.position, "title": skill.title, "icon": skill.icon,
                "state": state, "level_completed": done, "total_levels": skill.total_levels,
                "is_current": is_current,
                "next_lesson_id": by_level.get(done + 1) if state == "available" else None,
                "legendary_lesson_id": legendary if completed else None,
            })
        out_units.append({"id": unit.id, "position": unit.position, "title": unit.title,
                          "description": unit.description, "color": unit.color,
                          "completed_skills": sum(n["state"] == "completed" for n in nodes), "skills": nodes})
    return {"course": {"id": course.id, "title": course.title, "flag": course.flag}, "units": out_units}