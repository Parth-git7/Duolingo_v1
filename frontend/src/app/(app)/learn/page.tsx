"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { PathError, PathSkeleton } from "@/components/path/PathStates";
import { UnitBanner } from "@/components/path/UnitBanner";
import { UnitSection } from "@/components/path/UnitSection";
import { EmptyState } from "@/components/ui/EmptyState";
import { usePath } from "@/lib/queries";

export default function LearnPage() {
  const { data, isPending, isError, refetch } = usePath();
  const [openId, setOpenId] = useState<number | null>(null);
  const [activeUnitIdx, setActiveUnitIdx] = useState(0);
  const bannerRef = useRef<HTMLDivElement>(null);
  const dividerRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (openId === null) return;
    const onScroll = () => setOpenId(null);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [openId]);

  useEffect(() => {
    if (!data?.units.length) return;
    const updateActiveUnit = () => {
      const bannerBottom = bannerRef.current?.getBoundingClientRect().bottom ?? 0;
      let nextIdx = 0;
      for (let i = 0; i < dividerRefs.current.length; i++) {
        const el = dividerRefs.current[i];
        if (el && el.getBoundingClientRect().top <= bannerBottom) {
          nextIdx = i + 1;
        }
      }
      setActiveUnitIdx((prev) => (prev === nextIdx ? prev : nextIdx));
    };
    updateActiveUnit();
    window.addEventListener("scroll", updateActiveUnit, { passive: true });
    window.addEventListener("resize", updateActiveUnit, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateActiveUnit);
      window.removeEventListener("resize", updateActiveUnit);
    };
  }, [data?.units.length]);

  if (isPending) return <PathSkeleton />;
  if (isError) return <PathError onRetry={() => refetch()} />;

  const allDone = data.units.every((u) => u.completed_skills === u.skills.length);
  const activeUnit = data.units[Math.min(activeUnitIdx, data.units.length - 1)];

  // running index so the zigzag continues across units
  let offset = 0;
  return (
    <div
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest("[data-skill-node]")) setOpenId(null);
      }}
    >
      {activeUnit && <UnitBanner ref={bannerRef} unit={activeUnit} />}
      {data.units.map((unit, idx) => {
        const start = offset;
        offset += unit.skills.length;
        const nextUnit = data.units[idx + 1];
        return (
          <Fragment key={unit.id}>
            <UnitSection unit={unit} startIndex={start} openId={openId} onOpen={setOpenId} />
            {nextUnit && (
              <div
                ref={(el) => {
                  dividerRefs.current[idx] = el;
                }}
                className="flex items-center gap-4 px-2"
              >
                <div className="h-0.5 flex-1 bg-line" />
                <span className="text-center text-sm font-extrabold text-ink-soft">
                  {nextUnit.description}
                </span>
                <div className="h-0.5 flex-1 bg-line" />
              </div>
            )}
          </Fragment>
        );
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