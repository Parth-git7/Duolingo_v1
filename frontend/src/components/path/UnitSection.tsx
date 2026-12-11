import { cn } from "@/lib/cn";
import type { Unit } from "@/lib/types";
import { SkillNode } from "./SkillNode";
import { UnitBanner } from "./UnitBanner";

const OFFSETS = [0, 40, 56, 40, 0, -40, -56, -40]; // zigzag in px, continues across units

interface Props {
  unit: Unit;
  startIndex: number;
  openId: number | null;
  onOpen: (id: number | null) => void;
}

export function UnitSection({ unit, startIndex, openId, onOpen }: Props) {
  return (
    <section className="mt-6">
      <UnitBanner unit={unit} />
      <div className="flex flex-col items-center gap-10 py-14">
        {unit.skills.map((skill, i) => (
          <div
            key={skill.id}
            data-skill-node
            style={{ transform: `translateX(${OFFSETS[(startIndex + i) % OFFSETS.length]}px)` }}
            className={cn("relative", openId === skill.id && "z-20")}
          >
            <SkillNode
              skill={skill}
              color={unit.color}
              open={openId === skill.id}
              onToggle={() => onOpen(openId === skill.id ? null : skill.id)}
            />
          </div>
        ))}
      </div>
    </section>
  );
}