"use client";

import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { playSfx } from "@/lib/sound";
import { SpeakerButton } from "../SpeakerButton";
import { ChallengeShell } from "./ChallengeShell";
import { choiceTone, type ExerciseProps } from "./types";

export function MultipleChoice({ exercise, locked, verdict, onChange }: ExerciseProps<"multiple_choice">) {
  const [picked, setPicked] = useState<string | null>(null);

  const pick = useCallback(
    (option: string) => {
      if (locked) return;
      playSfx("tap");
      setPicked(option);
      onChange(option);
    },
    [locked, onChange],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const i = Number(e.key) - 1;
      if (e.target instanceof HTMLInputElement || !Number.isInteger(i) || i < 0 || i >= exercise.options.length) return;
      pick(exercise.options[i]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [exercise.options, pick]);

  return (
    <ChallengeShell title={exercise.prompt}>
      {(exercise.emoji || exercise.audio_text) && (
        <div className="flex items-center justify-center gap-4 py-2">
          {exercise.emoji && <span className="text-7xl" aria-hidden>{exercise.emoji}</span>}
          {exercise.audio_text && <SpeakerButton text={exercise.audio_text} size="lg" />}
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {exercise.options.map((option, i) => {
          const selected = picked === option;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={selected}
              onClick={() => pick(option)}
              className={cn(
                "flex items-center gap-3 rounded-duo border-2 border-b-4 px-4 py-4 text-left text-lg font-bold transition-colors",
                "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-macaw",
                choiceTone(selected, verdict),
                selected && verdict === false && "animate-shake",
                locked ? "cursor-default" : "active:translate-y-[2px] active:border-b-2",
              )}
            >
              <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 text-sm font-extrabold", selected ? "border-current" : "border-line text-ink-soft")}>
                {i + 1}
              </span>
              {option}
            </button>
          );
        })}
      </div>
    </ChallengeShell>
  );
}