"use client";

import type { Exercise } from "@/lib/types";
import { FillBlank } from "./FillBlank";
import { ListenTap } from "./ListenTap";
import { MatchPairs } from "./MatchPairs";
import { MultipleChoice } from "./MultipleChoice";
import { TranslateWordBank } from "./TranslateWordBank";
import { TypeAnswer } from "./TypeAnswer";
import type { ExerciseProps } from "./types";

type Shared = Omit<ExerciseProps<Exercise["type"]>, "exercise">;

export function ExerciseView({ exercise, ...shared }: { exercise: Exercise } & Shared) {
  switch (exercise.type) {
    case "multiple_choice": return <MultipleChoice exercise={exercise} {...shared} />;
    case "translate_word_bank": return <TranslateWordBank exercise={exercise} {...shared} />;
    case "match_pairs": return <MatchPairs exercise={exercise} {...shared} />;
    case "fill_blank": return <FillBlank exercise={exercise} {...shared} />;
    case "type_answer": return <TypeAnswer exercise={exercise} {...shared} />;
    case "listen_tap": return <ListenTap exercise={exercise} {...shared} />;
  }
}