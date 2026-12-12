"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

export type Pose = "happy" | "wave" | "celebrate" | "sad" | "thinking" | "sleepy" | "determined";

const FALLBACK: Record<Pose, string> = {
  happy: "🦉", wave: "🦉", celebrate: "🥳", sad: "😢", thinking: "🤔", sleepy: "😴", determined: "💪",
};

interface Props { pose?: Pose; size?: number; className?: string }

export function Mascot({ pose = "happy", size = 120, className }: Props) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span role="img" aria-label="Owl mascot" className={cn("select-none text-center leading-none", className)} style={{ fontSize: size * 0.7 }}>
        {FALLBACK[pose]}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/mascot/owl-${pose}.svg`}
      alt=""
      width={size}
      height={size}
      draggable={false}
      onError={() => setFailed(true)}
      className={cn("select-none", className)}
    />
  );
}