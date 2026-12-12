"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { playSfx } from "@/lib/sound";
import type { Pair } from "@/lib/types";
import { useSpeech } from "@/lib/useSpeech";
import { ChallengeShell } from "./ChallengeShell";
import type { ExerciseProps } from "./types";

const COLORS = [
  "border-macaw bg-macaw/15 text-macaw",
  "border-fox bg-fox/15 text-fox",
  "border-beetle bg-beetle/15 text-beetle",
  "border-bee bg-bee/20 text-bee-dark",
  "border-cardinal bg-cardinal/15 text-cardinal",
  "border-humpback bg-humpback/15 text-humpback",
];
const PENDING = "border-macaw bg-macaw/10 text-macaw";

type Side = "left" | "right";
type Linked = Pair & { color: number };

export function MatchPairs({ exercise, locked, verdict, onChange }: ExerciseProps<"match_pairs">) {
  const [linked, setLinked] = useState<Linked[]>([]);
  const [pending, setPending] = useState<{ side: Side; value: string } | null>(null);
  const { speak } = useSpeech();
  const total = exercise.left.length;

  const commit = (next: Linked[]) => {
    setLinked(next);
    onChange(next.length === total ? next.map(({ left, right }) => ({ left, right })) : null);
  };

  const choose = (side: Side, value: string) => {
    if (locked) return;
    playSfx("tap");
    if (side === "left") speak(value); // left column is the language being learned

    const existing = linked.find((p) => p[side] === value);
    if (existing) { // tap a linked item to undo
      setPending(null);
      return commit(linked.filter((p) => p !== existing));
    }
    if (!pending || pending.side === side) return setPending({ side, value });

    const pair = side === "left" ? { left: value, right: pending.value } : { left: pending.value, right: value };
    const used = new Set(linked.map((p) => p.color));
    setPending(null);
    commit([...linked, { ...pair, color: COLORS.findIndex((_, i) => !used.has(i)) }]);
  };

  const tone = (link?: Linked, isPending?: boolean) => {
    if (link) return verdict === true ? "border-feather bg-correct-bg text-correct" : verdict === false ? "border-cardinal bg-wrong-bg text-wrong" : COLORS[link.color];
    return isPending ? PENDING : "border-line bg-surface hover:bg-surface-2";
  };

  const cell = (side: Side, value: string) => {
    const link = linked.find((p) => p[side] === value);
    const isPending = pending?.side === side && pending.value === value;
    return (
      <button
        key={value}
        type="button"
        aria-pressed={!!link || isPending}
        onClick={() => choose(side, value)}
        className={cn(
          "rounded-duo border-2 border-b-4 px-3 py-4 text-center text-lg font-bold transition-colors",
          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-macaw",
          tone(link, isPending),
          link && verdict === false && "animate-shake",
        )}
      >
        {value}
      </button>
    );
  };

  return (
    <ChallengeShell title={exercise.prompt}>
      <div className="grid grid-cols-2 gap-x-4">
        <div className="flex flex-col gap-3">{exercise.left.map((v) => cell("left", v))}</div>
        <div className="flex flex-col gap-3">{exercise.right.map((v) => cell("right", v))}</div>
      </div>
    </ChallengeShell>
  );
}