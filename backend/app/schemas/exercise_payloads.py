"""Pydantic schemas for `exercises.payload` (one per ExerciseType).

The DB stores the payload JSON *without* the `type` key (it lives in its own column);
`parse_payload` re-injects it so the discriminated union can pick the right model.

Each model has `.public()` -> what the client may see BEFORE answering (never the answers).
"""
import random
from collections import Counter
from typing import Annotated, Literal, Union

from pydantic import BaseModel, ConfigDict, Field, TypeAdapter, model_validator

from app.core.text import tokenize

Direction = Literal["to_target", "to_source"]  # target = language being learned


class _Payload(BaseModel):
    model_config = ConfigDict(extra="forbid")


def _bank_covers(answers: list[str], bank: list[str]) -> None:
    have = Counter(w.lower() for w in bank)
    for a in answers:
        need = Counter(t.lower() for t in tokenize(a))
        if need - have:
            raise ValueError(f"word bank cannot build answer {a!r}")


class MultipleChoice(_Payload):
    type: Literal["multiple_choice"]
    prompt: str
    emoji: str | None = None
    options: list[str] = Field(min_length=2, max_length=6)
    answer: str

    @model_validator(mode="after")
    def _check(self):
        if self.answer not in self.options:
            raise ValueError("answer must be one of options")
        if len(set(self.options)) != len(self.options):
            raise ValueError("options must be unique")
        return self

    def public(self) -> dict:
        return {"type": self.type, "prompt": self.prompt, "emoji": self.emoji, "options": self.options}


class TranslateWordBank(_Payload):
    type: Literal["translate_word_bank"]
    prompt: str = "Translate this sentence"
    source: str
    direction: Direction
    word_bank: list[str] = Field(min_length=2)
    answers: list[str] = Field(min_length=1)  # accepted full sentences

    @model_validator(mode="after")
    def _check(self):
        _bank_covers(self.answers, self.word_bank)
        return self

    def public(self) -> dict:
        return {"type": self.type, "prompt": self.prompt, "source": self.source,
                "direction": self.direction, "word_bank": self.word_bank}


class Pair(_Payload):
    left: str   # target language
    right: str  # source language


class MatchPairs(_Payload):
    type: Literal["match_pairs"]
    prompt: str = "Tap the matching pairs"
    pairs: list[Pair] = Field(min_length=3, max_length=6)

    @model_validator(mode="after")
    def _check(self):
        if len({p.left for p in self.pairs}) != len(self.pairs) or len({p.right for p in self.pairs}) != len(self.pairs):
            raise ValueError("pair sides must be unique")
        return self

    def public(self) -> dict:
        left, right = [p.left for p in self.pairs], [p.right for p in self.pairs]
        random.shuffle(left)
        random.shuffle(right)
        return {"type": self.type, "prompt": self.prompt, "left": left, "right": right}


class FillBlank(_Payload):
    type: Literal["fill_blank"]
    prompt: str = "Fill in the missing word"
    sentence: str  # contains exactly one "___"
    translation: str
    options: list[str] = Field(min_length=2, max_length=4)
    answer: str

    @model_validator(mode="after")
    def _check(self):
        if self.sentence.count("___") != 1:
            raise ValueError('sentence must contain exactly one "___"')
        if self.answer not in self.options:
            raise ValueError("answer must be one of options")
        return self

    def public(self) -> dict:
        return {"type": self.type, "prompt": self.prompt, "sentence": self.sentence,
                "translation": self.translation, "options": self.options}


class TypeAnswer(_Payload):
    type: Literal["type_answer"]
    prompt: str
    source: str
    direction: Direction
    answers: list[str] = Field(min_length=1)
    placeholder: str = "Type your answer"

    def public(self) -> dict:
        return {"type": self.type, "prompt": self.prompt, "source": self.source,
                "direction": self.direction, "placeholder": self.placeholder}


class ListenTap(_Payload):
    """Audio (exercise.audio_text) is played by the client; learner taps what they heard."""
    type: Literal["listen_tap"]
    prompt: str = "Tap what you hear"
    word_bank: list[str] = Field(min_length=2)
    answers: list[str] = Field(min_length=1)

    @model_validator(mode="after")
    def _check(self):
        _bank_covers(self.answers, self.word_bank)
        return self

    def public(self) -> dict:
        return {"type": self.type, "prompt": self.prompt, "word_bank": self.word_bank}


ExercisePayload = Annotated[
    Union[MultipleChoice, TranslateWordBank, MatchPairs, FillBlank, TypeAnswer, ListenTap],
    Field(discriminator="type"),
]
_adapter: TypeAdapter[ExercisePayload] = TypeAdapter(ExercisePayload)


def parse_payload(exercise_type: str, payload: dict) -> ExercisePayload:
    """Validate a stored payload; raises pydantic.ValidationError on bad content."""
    return _adapter.validate_python({**payload, "type": exercise_type})
