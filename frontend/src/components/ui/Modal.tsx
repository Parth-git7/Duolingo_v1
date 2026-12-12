"use client";

import { useEffect } from "react";
import { cn } from "@/lib/cn";
import { useSpeech } from "@/lib/useSpeech";

interface Props { text: string; slow?: boolean; autoPlay?: boolean; size?: "sm" | "lg"; className?: string }

export function SpeakerButton({ text, slow, autoPlay, size = "sm", className }: Props) {
  const { speak, speaking, supported } = useSpeech();

  useEffect(() => {
    if (autoPlay) speak(text, slow);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (supported !== true) return null;
  return (
    <button
      type="button"
      onClick={() => speak(text, slow)}
      aria-label={slow ? "Play slowly" : "Play audio"}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-duo border-2 border-b-4 transition-transform",
        "active:translate-y-[2px] active:border-b-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-macaw",
        slow ? "border-line bg-surface text-macaw" : "border-macaw-dark bg-macaw text-white",
        size === "lg" ? "h-16 w-16 text-3xl" : "h-10 w-10 text-xl",
        speaking && "animate-pulse",
        className,
      )}
    >
      {slow ? "🐢" : "🔊"}
    </button>
  );
}