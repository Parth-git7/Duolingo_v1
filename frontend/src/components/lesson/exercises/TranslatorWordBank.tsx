// TranslateWordBank.tsx
"use client";

import { SpeakerButton } from "../SpeakerButton";
import { SpeechBubble } from "../SpeechBubble";
import { ChallengeShell } from "./ChallengeShell";
import type { ExerciseProps } from "./types";
import { WordBank } from "./WordBank";

export function TranslateWordBank({ exercise, locked, onChange }: ExerciseProps<"translate_word_bank">) {
  return (
    <ChallengeShell title={exercise.prompt}>
      <SpeechBubble>
        {exercise.audio_text && <SpeakerButton text={exercise.audio_text} />}
        <span className="text-lg font-bold">{exercise.source}</span>
      </SpeechBubble>
      <WordBank bank={exercise.word_bank} locked={locked} onChange={onChange} />
    </ChallengeShell>
  );
}