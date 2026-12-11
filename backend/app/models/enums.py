import enum


class LessonType(str, enum.Enum):
    NORMAL = "normal"
    LEGENDARY = "legendary"
    PRACTICE = "practice"


class ExerciseType(str, enum.Enum):
    MULTIPLE_CHOICE = "multiple_choice"
    TRANSLATE_WORD_BANK = "translate_word_bank"
    MATCH_PAIRS = "match_pairs"
    FILL_BLANK = "fill_blank"
    TYPE_ANSWER = "type_answer"
    LISTEN_TAP = "listen_tap"


class AttemptStatus(str, enum.Enum):
    IN_PROGRESS = "in_progress"
    PASSED = "passed"
    FAILED = "failed"
