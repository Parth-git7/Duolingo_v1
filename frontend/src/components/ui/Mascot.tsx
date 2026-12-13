"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

export type Pose = "happy" | "wave" | "celebrate" | "sad" | "thinking" | "sleepy" | "determined";

const FALLBACK: Record<Pose, string> = {
  happy: "🦉", wave: "🦉", celebrate: "🥳", sad: "😢", thinking: "🤔", sleepy: "😴", determined: "💪",
};

const POSE_ANIMATION: Record<Pose, string> = {
  happy: "animate-mascot-bob",
  wave: "",
  celebrate: "animate-mascot-celebrate",
  sad: "animate-mascot-sad",
  thinking: "animate-mascot-think",
  sleepy: "animate-mascot-sleep",
  determined: "animate-mascot-bob",
};

interface Props { pose?: Pose; size?: number; className?: string; animate?: boolean; color?: string }

export function Mascot({ pose = "happy", size = 120, className, animate = true, color }: Props) {
  const [failed, setFailed] = useState(false);
  const animClass = animate ? POSE_ANIMATION[pose] : "";
  if (pose === "wave") {
    const main = color ?? "#58CC02";
    const dark = color ? `color-mix(in srgb, ${color} 78%, black)` : "#58A700";
    const light = color ? `color-mix(in srgb, ${color} 68%, white)` : "#89E219";
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 240 240"
        width={size}
        height={size}
        aria-hidden="true"
        className={cn("select-none", className)}
      >
        <path fill="#E08600" d="M74 202c-6 3-8 10-4 15 4 5 12 6 18 2 5 4 14 4 19-2 4-5 3-12-3-16-8-5-22-4-30 1z" />
        <path fill="#FF9600" d="M74 198c-6 3-8 10-4 15 4 5 12 6 18 2 5 4 14 4 19-2 4-5 3-12-3-16-8-5-22-4-30 1z" />
        <path fill="#E08600" d="M166 202c6 3 8 10 4 15-4 5-12 6-18 2-5 4-14 4-19-2-4-5-3-12 3-16 8-5 22-4 30 1z" />
        <path fill="#FF9600" d="M166 198c6 3 8 10 4 15-4 5-12 6-18 2-5 4-14 4-19-2-4-5-3-12 3-16 8-5 22-4 30 1z" />
        <path fill={dark} d="M94 46c-12-12-26-16-34-8-6 6-4 17 5 22 9 5 22 0 29-14z" />
        <path fill={main} d="M94 42c-12-12-26-16-34-8-6 6-3 15 6 19 9 4 21 0 28-11z" />
        <g transform="translate(240 0) scale(-1 1)">
          <path fill={dark} d="M94 46c-12-12-26-16-34-8-6 6-4 17 5 22 9 5 22 0 29-14z" />
          <path fill={main} d="M94 42c-12-12-26-16-34-8-6 6-3 15 6 19 9 4 21 0 28-11z" />
        </g>
        <path fill={dark} d="M120 38c46 0 76 32 76 76 0 54-30 92-76 92s-76-38-76-92c0-44 30-76 76-76z" />
        <path fill={main} d="M120 38c46 0 76 32 76 74 0 50-30 85-76 85s-76-35-76-85c0-42 30-74 76-74z" />
        <path fill={light} d="M120 142c-10 0-16-6-26-4-16 3-26 16-26 30 0 18 22 28 52 28s52-10 52-28c0-14-10-27-26-30-10-2-16 4-26 4z" />
        <path fill={dark} d="M52 116c-19 10-31 32-29 49 1 11 10 15 21 12 12-3 21-13 22-27 1-11-3-24-14-34z" />
        <path fill={main} d="M52 116c-19 10-31 30-29 45 1 6 7 8 12 4 4-3 7-7 9-12 2 6 7 8 12 4 6-5 9-14 7-26-2-8-6-13-11-15z" />
        <g style={{ transformOrigin: "182px 130px" }} className={animate ? "animate-wing-wave" : undefined}>
          <path fill={dark} d="M182 142c19-2 37-20 43-42 3-12-3-21-13-20-11 1-23 13-30 28-6 12-6 25 0 34z" />
          <path fill={main} d="M182 138c18-2 36-20 42-41 3-10-3-18-12-17-10 1-21 12-28 26-3 7-5 15-4 22 1 5 2 8 2 10z" />
        </g>
        <circle cx="88" cy="93" r="28" fill="#FFFFFF" />
        <circle cx="152" cy="93" r="28" fill="#FFFFFF" />
        <ellipse cx="95" cy="92" rx="14" ry="16" fill="#4B4B4B" />
        <ellipse cx="145" cy="92" rx="14" ry="16" fill="#4B4B4B" />
        <ellipse cx="91" cy="84" rx="6" ry="4.5" transform="rotate(-40 91 84)" fill="#FFFFFF" />
        <ellipse cx="141" cy="84" rx="6" ry="4.5" transform="rotate(-40 141 84)" fill="#FFFFFF" />
        <path fill="#E08600" d="M103 113c0-7 8-12 17-12s17 5 17 12c0 9-8 25-17 25s-17-16-17-25z" />
        <path fill="#FF9600" d="M103 110c0-7 8-11 17-11s17 4 17 11c0 9-8 24-17 24s-17-15-17-24z" />
        <path fill="#EA2B2B" d="M108 112c7 2 17 2 24 0-2 9-6 17-12 17s-10-8-12-17z" />
        <path fill="#FF4B4B" d="M112 121c4-3 12-3 16 0-2 5-5 8-8 8s-6-3-8-8z" />
      </svg>
    );
  }
  if (failed) {
    return (
      <span role="img" aria-label="Owl mascot" className={cn("select-none text-center leading-none", animClass, className)} style={{ fontSize: size * 0.7 }}>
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
      className={cn("select-none", animClass, className)}
    />
  );
}