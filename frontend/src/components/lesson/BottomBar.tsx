"use client";

import { useEffect } from "react";
import { Button3D } from "@/components/ui/Button3D";
import { cn } from "@/lib/cn";
import { ExplainMistake } from "./ExplainMistake";

const PRAISE = ["Amazing!", "Nice!", "Great job!", "You got it!", "Perfect!", "Well done!"];

export interface Feedback { correct: boolean; correctAnswer: string }

interface Props {
  feedback: Feedback | null;
  canCheck: boolean;
  submitting: boolean;
  onCheck: () => void;
  onContinue: () => void;
  /** Stable per-exercise value so the praise line doesn't change on re-render. */
  praiseSeed: number;
  /** Current exercise, so a wrong answer can offer an AI explanation. */
  exerciseId: number | null;
}

export function BottomBar({ feedback, canCheck, submitting, onCheck, onContinue, praiseSeed, exerciseId }: Props) {
  const action = feedback ? onContinue : onCheck;
  const enabled = feedback ? true : canCheck && !submitting;

  // Enter = Check / Continue (ignored when a button already has focus, to avoid double fire)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || e.target instanceof HTMLButtonElement) return;
      if (enabled) action();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [action, enabled]);

  const tone = !feedback ? "idle" : feedback.correct ? "correct" : "wrong";

  return (
    <footer
      className={cn(
        "border-t-2 px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:py-6",
        tone === "idle" && "border-line bg-surface",
        tone === "correct" && "animate-slide-up border-transparent bg-correct-bg",
        tone === "wrong" && "animate-slide-up border-transparent bg-wrong-bg",
      )}
      role={feedback ? "status" : undefined}
      aria-live="polite"
    >
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between gap-4">
          {feedback ? (
            <div className="flex items-center gap-3 sm:gap-4">
              <span
                className={cn(
                  "flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-2xl font-black sm:h-16 sm:w-16 sm:text-4xl",
                  feedback.correct ? "text-correct" : "text-wrong",
                )}
                aria-hidden
              >
                {feedback.correct ? "✓" : "✕"}
              </span>
              <div className={cn("min-w-0", feedback.correct ? "text-correct" : "text-wrong")}>
                <p className="text-xl font-extrabold sm:text-2xl">
                  {feedback.correct ? PRAISE[praiseSeed % PRAISE.length] : "Correct solution:"}
                </p>
                {!feedback.correct && <p className="break-words text-base font-bold sm:text-lg">{feedback.correctAnswer}</p>}
              </div>
            </div>
          ) : (
            <span />
          )}

          <Button3D
            variant={tone === "wrong" ? "danger" : "primary"}
            disabled={!enabled}
            onClick={action}
            className="min-w-[120px] sm:min-w-[150px]"
          >
            {feedback ? "Continue" : submitting ? "…" : "Check"}
          </Button3D>
        </div>

        {tone === "wrong" && exerciseId != null && <ExplainMistake exerciseId={exerciseId} />}
      </div>
    </footer>
  );
}