"""Server-side answer checking: the client never sees the solution before submitting."""
from app.core.text import normalize
from app.schemas.exercise_payloads import (ExercisePayload, FillBlank, ListenTap, MatchPairs, MultipleChoice,
                                           TranslateWordBank, TypeAnswer)

Answer = str | list[dict[str, str]]


def is_correct(p: ExercisePayload, answer: Answer) -> bool:
    if isinstance(p, (MultipleChoice, FillBlank)):
        return isinstance(answer, str) and answer == p.answer
    if isinstance(p, (TranslateWordBank, TypeAnswer, ListenTap)):
        return isinstance(answer, str) and normalize(answer) in {normalize(a) for a in p.answers}
    if isinstance(p, MatchPairs):
        if not isinstance(answer, list) or len(answer) != len(p.pairs):
            return False
        return {(a.get("left"), a.get("right")) for a in answer} == {(q.left, q.right) for q in p.pairs}
    return False


def display_answer(p: ExercisePayload) -> str:
    if isinstance(p, MatchPairs):
        return "; ".join(f"{q.left} = {q.right}" for q in p.pairs)
    if isinstance(p, (MultipleChoice, FillBlank)):
        return p.answer
    return p.answers[0]