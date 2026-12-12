"use client";

import { useState } from "react";
import { PathError, PathSkeleton } from "@/components/path/PathStates";
import { UnitSection } from "@/components/path/UnitSection";
import { EmptyState } from "@/components/ui/EmptyState";
import { usePath } from "@/lib/queries";

export default function LearnPage() {
  const { data, isPending, isError, refetch } = usePath();
  const [openId, setOpenId] = useState<number | null>(null);

  if (isPending) return <PathSkeleton />;
  if (isError) return <PathError onRetry={() => refetch()} />;

  const allDone = data.units.every((u) => u.completed_skills === u.skills.length);

  // running index so the zigzag continues across units
  let offset = 0;
  return (
    
      <div
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest("[data-skill-node]")) setOpenId(null);
        }}
      >
      {data.units.map((unit) => {
        const start = offset;
        offset += unit.skills.length;
        return <UnitSection key={unit.id} unit={unit} startIndex={start} openId={openId} onOpen={setOpenId} />;
      })}
      {allDone && (
        <EmptyState
          pose="celebrate"
          title="You finished the course!"
          body="Try the Legendary challenges on your completed skills. More units are coming soon."
        />
      )}
    </div>
  );
}