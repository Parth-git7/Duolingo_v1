"use client";

import { useState } from "react";
import { PathError, PathSkeleton } from "@/components/path/PathStates";
import { UnitSection } from "@/components/path/UnitSection";
import { usePath } from "@/lib/queries";

export default function LearnPage() {
  const { data, isPending, isError, refetch } = usePath();
  const [openId, setOpenId] = useState<number | null>(null);

  if (isPending) return <PathSkeleton />;
  if (isError) return <PathError onRetry={() => refetch()} />;

  // running index so the zigzag continues across units
  let offset = 0;
  return (
    <div onClick={(e) => e.target === e.currentTarget && setOpenId(null)}>
      {data.units.map((unit) => {
        const start = offset;
        offset += unit.skills.length;
        return <UnitSection key={unit.id} unit={unit} startIndex={start} openId={openId} onOpen={setOpenId} />;
      })}
    </div>
  );
}