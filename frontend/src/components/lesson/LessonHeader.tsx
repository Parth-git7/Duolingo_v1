"use client";

import { cn } from "@/lib/cn";
import { selectProgress, useLessonStore } from "@/lib/lessonStore";
import { useCountdown } from "@/lib/useCountdown";
import { useEffect } from "react";
import { Icon } from "@/components/ui/Icon";

interface Props { onQuit: () => void; onTimeUp: () => void }

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function LessonHeader({ onQuit, onTimeUp }: Props) {
  const progress = useLessonStore(selectProgress);
  const hearts = useLessonStore((s) => s.hearts);
  const lesson = useLessonStore((s) => s.lesson);
  const timeLimit = useLessonStore((s) => s.timeLimit);
  const startedAt = useLessonStore((s) => s.startedAt);
  const left = useCountdown(startedAt, timeLimit);
  const legendary = lesson?.type === "legendary";
  

  useEffect(() => {
    if (left === 0) onTimeUp();
  }, [left, onTimeUp]);


  return (
    <header className="mx-auto flex w-full max-w-3xl items-center gap-4 px-4 pt-6 sm:gap-6">
      <button
        type="button"
        onClick={onQuit}
        aria-label="Quit lesson"
        className="rounded-full p-1 text-3xl font-black leading-none text-hare transition-colors hover:text-ink-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-macaw"
      >
        ✕
      </button>

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
        className="relative h-4 flex-1 overflow-hidden rounded-full bg-line"
      >
        <div
          className={cn("h-full rounded-full transition-[width] duration-500 ease-out", legendary ? "bg-beetle" : "bg-feather")}
          style={{ width: `${Math.max(progress, progress > 0 ? 4 : 0)}%` }}
        >
          {/* Duolingo's glossy highlight stripe */}
          <span className="absolute inset-x-2 top-1 h-1 rounded-full bg-white/30" />
        </div>
      </div>

      {left != null && (
        <span className={cn("min-w-[3.5rem] text-center text-lg font-extrabold tabular-nums", left <= 30 ? "text-cardinal" : "text-beetle")}>
          ⏱ {mmss(left)}
        </span>
      )}

      <span className="flex items-center gap-1.5 text-lg font-extrabold text-cardinal" title="Hearts">
        <span key={hearts?.hearts} className="inline-block animate-pop">
            <Icon name={hearts?.hearts ? "heart" : "heart-empty"} size={28} />
        </span>
        {hearts?.hearts ?? "–"}
      </span>
    </header>
  );
}