from fastapi import APIRouter

from app.api.deps import CurrentUser, DbSession
from app.schemas.api import AnswerIn, AnswerOut, CompleteOut, FailOut, StartOut, ExplainIn, ExplainOut
from app.services import explain, lessons
router = APIRouter(tags=["lessons"])


@router.post("/lessons/{lesson_id}/start", response_model=StartOut)
def start_lesson(lesson_id: int, user: CurrentUser, db: DbSession):
    return lessons.start(db, user, lesson_id)


@router.post("/attempts/{attempt_id}/answer", response_model=AnswerOut)
def submit_answer(attempt_id: int, body: AnswerIn, user: CurrentUser, db: DbSession):
    given = body.answer if isinstance(body.answer, str) else [p.model_dump() for p in body.answer]
    return lessons.answer(db, user, attempt_id, body.exercise_id, given)


@router.post("/attempts/{attempt_id}/complete", response_model=CompleteOut)
def complete_attempt(attempt_id: int, user: CurrentUser, db: DbSession):
    return lessons.complete(db, user, attempt_id)


@router.post("/attempts/{attempt_id}/fail", response_model=FailOut)
def fail_attempt(attempt_id: int, user: CurrentUser, db: DbSession):
    return lessons.fail(db, user, attempt_id)

@router.post("/attempts/{attempt_id}/explain", response_model=ExplainOut)
def explain_mistake(attempt_id: int, body: ExplainIn, user: CurrentUser, db: DbSession):
    return explain.explain(db, user, attempt_id, body.exercise_id)