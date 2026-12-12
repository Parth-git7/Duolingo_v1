import type { Unit } from "@/lib/types";

export function UnitBanner({ unit }: { unit: Unit }) {
  return (
    <div
      className="sticky top-14 z-10 flex items-center justify-between rounded-duo px-5 py-4 text-white shadow-[0_4px_0_rgba(0,0,0,0.2)] xl:top-4"
      style={{ backgroundColor: unit.color }}
    >
      <div>
        <p className="text-sm font-extrabold uppercase tracking-wider opacity-80">Unit {unit.position}</p>
        <h2 className="text-xl font-extrabold">{unit.description}</h2>
      </div>
      <span className="rounded-duo bg-black/15 px-3 py-1 text-sm font-extrabold">
        {unit.completed_skills}/{unit.skills.length}
      </span>
    </div>
  );
}