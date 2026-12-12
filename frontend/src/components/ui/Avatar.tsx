"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

interface Props { name: string; avatar?: string; size?: number; className?: string }

export function Avatar({ name, avatar, size = 40, className }: Props) {
  const [failed, setFailed] = useState(false);
  if (!avatar || failed) {
    return (
      <span
        aria-hidden
        style={{ width: size, height: size, fontSize: size * 0.45 }}
        className={cn("flex shrink-0 items-center justify-center rounded-full bg-macaw font-extrabold uppercase text-white", className)}
      >
        {name.slice(0, 1)}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/avatars/${avatar}.svg`}
      alt=""
      width={size}
      height={size}
      draggable={false}
      onError={() => setFailed(true)}
      className={cn("shrink-0 rounded-full", className)}
    />
  );
}