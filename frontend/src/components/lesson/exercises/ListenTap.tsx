// ListenTap.tsx
"use client";

import { useSpeech } from "@/lib/useSpeech";
import { SpeakerButton } from "../SpeakerButton";
import { ChallengeShell } from "./ChallengeShell";
import type { ExerciseProps } from "./types";
import { WordBank } from "./WordBank";

export function ListenTap({ exercise, locked, onChange }: ExerciseProps<"listen_tap">) {
  const { supported } = useSpeech();
  const text = exercise.audio_text;
  return (
    <ChallengeShell title={exercise.prompt}>
      <div className="flex items-center justify-center gap-4 py-4">
        {text && <SpeakerButton text={text} size="lg" autoPlay />}
        {text && <SpeakerButton text={text} size="lg" slow />}
        {text && supported === false && (
          <p className="rounded-duo border-2 border-line p-3 font-bold text-ink-soft">Audio isn&apos;t available in this browser: {text}</p>
        )}
      </div>
      <WordBank bank={exercise.word_bank} locked={locked} onChange={onChange} />
    </ChallengeShell>
  );
}