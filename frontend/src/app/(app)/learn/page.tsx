"use client";

import { useEffect, useState } from "react";
import { PathError, PathSkeleton } from "@/components/path/PathStates";
import { UnitSection } from "@/components/path/UnitSection";
import { usePath } from "@/lib/queries";

export default function LearnPage() {
  const { data, isPending, isError, refetch } = usePath();
  const [openId, setOpenId] = useState<number | null>(null);

  useEffect(() => {
    if (openId === null) return;
    const close = (e: PointerEvent) => {
      if (!(e.target as Element).closest("[data-skill-node]")) setOpenId(null);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [openId]);

  if (isPending) return <PathSkeleton />;
  if (isError) return <PathError onRetry={() => refetch()} />;

  let seen = 0;
  return (
    <>
      {data.units.map((unit) => {
        const startIndex = seen;
        seen += unit.skills.length;
        return <UnitSection key={unit.id} unit={unit} startIndex={startIndex} openId={openId} onOpen={setOpenId} />;
      })}
      <div className="py-10 text-center">
        <div className="text-6xl">🦉</div>
        <p className="mt-2 font-extrabold text-ink-soft">More units coming soon</p>
      </div>
    </>
  );
}