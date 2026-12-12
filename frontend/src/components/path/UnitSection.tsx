import { Mascot } from "@/components/ui/Mascot";
import { cn } from "@/lib/cn";
import type { Unit } from "@/lib/types";
import { SkillNode } from "./SkillNode";

const OFFSETS = [0, 40, 56, 40, 0, -40, -56, -40]; // zigzag in px, continues across units

interface Props {
  unit: Unit;
  startIndex: number;
  openId: number | null;
  onOpen: (id: number | null) => void;
}

export function UnitSection({ unit, startIndex, openId, onOpen }: Props) {
  const avgOffset =
    unit.skills.reduce((sum, _, i) => sum + OFFSETS[(startIndex + i) % OFFSETS.length], 0) /
    (unit.skills.length || 1);
  // Place mascot in the concave pocket opposite the zigzag curve
  const mascotOnRight = avgOffset < 0;
  return (
    <section>
      <div className="relative flex flex-col items-center gap-6 py-8">
        <div
          className={cn(
            "pointer-events-none absolute top-[58%] h-32 w-32 -translate-y-1/2 sm:h-52 sm:w-52",
            mascotOnRight ? "right-0" : "left-0",
          )}
        >
          <Mascot pose="wave" size={208} color={unit.color} className="h-full w-full" />
        </div>
        {unit.skills.map((skill, i) => {
          const offset = OFFSETS[(startIndex + i) % OFFSETS.length];
          return (
            <div
              key={skill.id}
              data-skill-node
              style={{ transform: `translateX(${offset}px)` }}
              className={cn("relative", openId === skill.id && "z-[5]")}
            >
              <SkillNode
                skill={skill}
                color={unit.color}
                open={openId === skill.id}
                onToggle={() => onOpen(openId === skill.id ? null : skill.id)}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}