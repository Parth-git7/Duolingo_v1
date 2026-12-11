"""Turns a skill's vocab into a list of varied exercises for each level (deterministic)."""
import random
from dataclasses import dataclass

from app.core.text import normalize, tokenize
from app.models.enums import ExerciseType as T

ES_FILLER = ["el", "la", "un", "una", "yo", "tú", "es", "y", "no", "muy"]
EN_FILLER = ["the", "a", "is", "and", "I", "you", "not", "very"]


@dataclass(frozen=True)
class ExerciseSpec:
    type: T
    payload: dict          # stored WITHOUT the "type" key
    audio_text: str | None = None


class SkillExerciseBuilder:
    def __init__(self, words: list[tuple], phrases: list[tuple], rng: random.Random):
        self.words, self.phrases, self.rng = words, phrases, rng
        # distractor pools (deduplicated, order-stable so seeding is deterministic)
        es_tokens = [t for p in phrases for t in tokenize(p[0])] + [w[0].split()[-1] for w in words] + ES_FILLER
        en_tokens = [t for p in phrases for t in tokenize(p[1])] + EN_FILLER
        self.es_pool, self.en_pool = list(dict.fromkeys(es_tokens)), list(dict.fromkeys(en_tokens))

    # ---- helpers ----
    def _bank(self, answer: str, pool: list[str], extra: int = 3) -> list[str]:
        used = {t.lower() for t in tokenize(answer)}
        cands = [t for t in pool if t.lower() not in used]
        bank = tokenize(answer) + self.rng.sample(cands, min(extra, len(cands)))
        self.rng.shuffle(bank)
        return bank

    # ---- exercise builders ----
    def mc_to_target(self, w) -> ExerciseSpec:
        others = self.rng.sample([x[0] for x in self.words if x != w], 3)
        opts = [w[0], *others]
        self.rng.shuffle(opts)
        return ExerciseSpec(T.MULTIPLE_CHOICE, {"prompt": f"Which one of these is “{w[1]}”?",
                                                "emoji": w[2] or None, "options": opts, "answer": w[0]})

    def mc_to_source(self, w) -> ExerciseSpec:
        others = self.rng.sample([x[1] for x in self.words if x != w], 3)
        opts = [w[1], *others]
        self.rng.shuffle(opts)
        return ExerciseSpec(T.MULTIPLE_CHOICE, {"prompt": f"What does “{w[0]}” mean?", "emoji": None,
                                                "options": opts, "answer": w[1]}, audio_text=w[0])

    def match(self) -> ExerciseSpec:
        chosen = self.rng.sample(self.words, min(5, len(self.words)))
        return ExerciseSpec(T.MATCH_PAIRS, {"pairs": [{"left": w[0], "right": w[1]} for w in chosen]})

    def wb(self, p, direction: str) -> ExerciseSpec:
        if direction == "to_source":   # read Spanish, build English
            payload = {"source": p[0], "direction": direction, "answers": [p[1]], "word_bank": self._bank(p[1], self.en_pool)}
            return ExerciseSpec(T.TRANSLATE_WORD_BANK, payload, audio_text=p[0])
        payload = {"source": p[1], "direction": direction, "answers": [p[0]], "word_bank": self._bank(p[0], self.es_pool)}
        return ExerciseSpec(T.TRANSLATE_WORD_BANK, payload)  # no audio: it would leak the answer

    def fill(self, p) -> ExerciseSpec:
        es, en, blank = p
        pool = [q[2] for q in self.phrases if q != p] + [w[0].split()[-1] for w in self.words]
        cands = [c for c in dict.fromkeys(pool) if normalize(c) != normalize(blank)]
        opts = [blank, *self.rng.sample(cands, 2)]
        self.rng.shuffle(opts)
        return ExerciseSpec(T.FILL_BLANK, {"sentence": es.replace(blank, "___", 1), "translation": en,
                                           "options": opts, "answer": blank})

    def type_word(self, w, direction: str) -> ExerciseSpec:
        if direction == "to_target":
            return ExerciseSpec(T.TYPE_ANSWER, {"prompt": "Write this in Spanish", "source": w[1],
                                                "direction": direction, "answers": [w[0]]})
        return ExerciseSpec(T.TYPE_ANSWER, {"prompt": "Write this in English", "source": w[0],
                                            "direction": direction, "answers": [w[1]]}, audio_text=w[0])

    def type_phrase(self, p, direction: str) -> ExerciseSpec:
        if direction == "to_target":
            return ExerciseSpec(T.TYPE_ANSWER, {"prompt": "Write this in Spanish", "source": p[1],
                                                "direction": direction, "answers": [p[0]]})
        return ExerciseSpec(T.TYPE_ANSWER, {"prompt": "Write this in English", "source": p[0],
                                            "direction": direction, "answers": [p[1]]}, audio_text=p[0])

    def listen(self, p) -> ExerciseSpec:
        return ExerciseSpec(T.LISTEN_TAP, {"answers": [p[0]], "word_bank": self._bank(p[0], self.es_pool)}, audio_text=p[0])


def build_lesson(words, phrases, level: int, rng: random.Random) -> list[ExerciseSpec]:
    """level 1-3 = normal lessons (crowns); level 4 = legendary challenge (hardest mix)."""
    b = SkillExerciseBuilder(words, phrases, rng)
    w = lambda i: words[i % len(words)]    # noqa: E731
    p = lambda i: phrases[i % len(phrases)]  # noqa: E731
    if level == 1:
        return [b.mc_to_target(w(0)), b.mc_to_target(w(1)), b.match(), b.mc_to_source(w(2)),
                b.wb(p(0), "to_source"), b.mc_to_target(w(3)), b.wb(p(1), "to_source"),
                b.mc_to_source(w(4)), b.fill(p(2)), b.type_word(w(5), "to_target")]
    if level == 2:
        return [b.mc_to_source(w(0)), b.wb(p(0), "to_target"), b.match(), b.fill(p(1)), b.listen(p(2)),
                b.mc_to_target(w(1)), b.wb(p(1), "to_target"), b.type_word(w(2), "to_target"),
                b.fill(p(3)), b.wb(p(3), "to_source")]
    if level == 3:
        return [b.type_word(w(3), "to_target"), b.wb(p(2), "to_target"), b.listen(p(0)),
                b.type_phrase(p(0), "to_target"), b.mc_to_source(w(4)), b.fill(p(0)), b.match(),
                b.wb(p(3), "to_target"), b.type_phrase(p(1), "to_source"), b.listen(p(3)),
                b.type_phrase(p(2), "to_target"), b.fill(p(1))]
    return [b.type_phrase(p(0), "to_target"), b.listen(p(1)), b.wb(p(2), "to_target"), b.type_word(w(0), "to_target"),
            b.type_phrase(p(3), "to_target"), b.listen(p(2)), b.fill(p(2)), b.type_phrase(p(1), "to_source"),
            b.type_word(w(1), "to_source"), b.wb(p(0), "to_target"), b.listen(p(3)), b.fill(p(3))]
