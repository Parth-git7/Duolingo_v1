"use client";

import { forwardRef } from "react";
import type { Unit } from "@/lib/types";

export const UnitBanner = forwardRef<HTMLDivElement, { unit: Unit }>(function UnitBanner({ unit }, ref) {
  return (
    <div
      ref={ref}
      className="sticky top-14 z-10 mt-3 flex items-center justify-between rounded-duo border-b-4 px-4 py-2.5 text-white transition-colors duration-300 xl:top-4"
      style={{
        backgroundColor: unit.color,
        borderBottomColor: `color-mix(in srgb, ${unit.color} 72%, black)`,
      }}
    >
      <div>
        <p className="text-xs font-extrabold uppercase tracking-wider opacity-80">Unit {unit.position}</p>
        <h2 className="text-lg font-extrabold leading-snug">{unit.description}</h2>
      </div>
      <span className="rounded-duo bg-black/15 px-2.5 py-0.5 text-xs font-extrabold">
        {unit.completed_skills}/{unit.skills.length}
      </span>
    </div>
  );
});