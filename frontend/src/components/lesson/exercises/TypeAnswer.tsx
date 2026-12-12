"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { SpeakerButton } from "../SpeakerButton";
import { SpeechBubble } from "../SpeechBubble";
import { ChallengeShell } from "./ChallengeShell";
import type { ExerciseProps } from "./types";

const ACCENTS = ["á", "é", "í", "ó", "ú", "ñ", "ü", "¿", "¡"];

export function TypeAnswer({ exercise, locked, verdict, onChange }: ExerciseProps<"type_answer">) {
  const [value, setValue] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  const toTarget = exercise.direction === "to_target";

  const update = (next: string) => {
    setValue(next);
    onChange(next.trim() ? next : null);
  };

  const insert = (char: string) => {
    const el = ref.current;
    if (!el || locked) return;
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? start;
    update(value.slice(0, start) + char + value.slice(end));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + 1, start + 1);
    });
  };

  return (
    <ChallengeShell title={exercise.prompt}>
      <SpeechBubble>
        {exercise.audio_text && <SpeakerButton text={exercise.audio_text} />}
        <span className="text-lg font-bold">{exercise.source}</span>
      </SpeechBubble>

      <input
        ref={ref}
        autoFocus
        value={value}
        readOnly={locked}
        onChange={(e) => update(e.target.value)}
        placeholder={exercise.placeholder}
        lang={toTarget ? "es" : "en"}
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        aria-label="Your answer"
        className={cn(
          "w-full rounded-duo border-2 bg-surface-2 p-4 text-lg font-semibold outline-none transition-colors placeholder:text-hare",
          verdict === true ? "border-feather" : verdict === false ? "border-cardinal" : "border-line focus:border-macaw",
        )}
      />

      {toTarget && (
        <div className="flex flex-wrap gap-2" aria-label="Special characters">
          {ACCENTS.map((c) => (
            <button
              key={c}
              type="button"
              disabled={locked}
              // mouseDown + preventDefault keeps focus (and the caret) in the input
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => insert(c)}
              className="h-10 w-10 rounded-lg border-2 border-b-4 border-line bg-surface text-lg font-bold hover:bg-surface-2 active:translate-y-[2px] active:border-b-2"
            >
              {c}
            </button>
          ))}
        </div>
      )}
    </ChallengeShell>
  );
}