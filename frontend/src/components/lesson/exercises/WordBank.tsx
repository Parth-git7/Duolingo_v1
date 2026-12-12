// WordBank.tsx
"use client";

import { useState } from "react";
import { playSfx } from "@/lib/sound";
import type { AnswerValue } from "@/lib/types";
import { Token } from "./Token";

interface Props { bank: string[]; locked: boolean; onChange: (a: AnswerValue | null) => void }

export function WordBank({ bank, locked, onChange }: Props) {
  const [placed, setPlaced] = useState<number[]>([]); // indices into `bank`, in answer order

  const commit = (next: number[]) => {
    setPlaced(next);
    onChange(next.length ? next.map((i) => bank[i]).join(" ") : null);
  };

  return (
    <div className="flex flex-col gap-6">
      <div aria-label="Your answer" className="flex min-h-[112px] flex-wrap content-start gap-2 border-y-2 border-line py-3">
        {placed.map((i) => (
          <Token key={i} disabled={locked} onClick={() => commit(placed.filter((x) => x !== i))}>
            {bank[i]}
          </Token>
        ))}
      </div>
      <div aria-label="Word bank" className="flex flex-wrap justify-center gap-2">
        {bank.map((word, i) => {
          const used = placed.includes(i);
          return (
            <Token
              key={i}
              ghost={used}
              disabled={locked || used}
              onClick={() => {
                playSfx("tap");
                commit([...placed, i]);
              }}
            >
              {word}
            </Token>
          );
        })}
      </div>
    </div>
  );
}