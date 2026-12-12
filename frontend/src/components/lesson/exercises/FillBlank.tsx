"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { playSfx } from "@/lib/sound";
import { ChallengeShell } from "./ChallengeShell";
import { Token } from "./Token";
import { choiceTone, type ExerciseProps } from "./types";

export function FillBlank({ exercise, locked, verdict, onChange }: ExerciseProps<"fill_blank">) {
  const [picked, setPicked] = useState<string | null>(null);
  const [before, after] = exercise.sentence.split("___"); // backend guarantees exactly one blank

  const choose = (option: string) => {
    if (locked) return;
    playSfx("tap");
    setPicked(option);
    onChange(option);
  };
  const clear = () => {
    if (locked) return;
    setPicked(null);
    onChange(null);
  };

  return (
    <ChallengeShell title={exercise.prompt}>
      <div>
        <p className="text-2xl font-bold leading-[3.25rem]">
          {before}
          {picked ? (
            <button
              type="button"
              onClick={clear}
              className={cn("inline-block rounded-duo border-2 border-b-4 px-4 py-1 align-middle text-xl", choiceTone(true, verdict), verdict === false && "animate-shake")}
            >
              {picked}
            </button>
          ) : (
            <span aria-label="blank" className="inline-block h-10 w-28 border-b-2 border-ink-soft align-bottom" />
          )}
          {after}
        </p>
        <p className="mt-1 text-base font-semibold text-ink-soft">{exercise.translation}</p>
      </div>
      <div className="flex flex-wrap justify-center gap-2 pt-4">
        {exercise.options.map((option) => (
          <Token key={option} ghost={picked === option} disabled={locked} onClick={() => choose(option)}>
            {option}
          </Token>
        ))}
      </div>
    </ChallengeShell>
  );
}