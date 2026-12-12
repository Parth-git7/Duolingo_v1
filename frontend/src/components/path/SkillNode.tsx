"use client";

import { useRouter } from "next/navigation";
import { Button3D } from "@/components/ui/Button3D";
import { cn } from "@/lib/cn";
import type { Skill } from "@/lib/types";
import { Icon } from "@/components/ui/Icon";

const ICONS: Record<string, string> = {
  hand: "👋", apple: "🍎", paw: "🐾", users: "👥", palette: "🎨",
  hash: "🔢", home: "🏠", plane: "✈️", book: "📖",
};
const GOLD = "#FFC800";

interface Props { skill: Skill; color: string; open: boolean; onToggle: () => void }

export function SkillNode({ skill, color, open, onToggle }: Props) {
  const locked = skill.state === "locked";
  const completed = skill.state === "completed";
  const pct = (100 * skill.level_completed) / skill.total_levels;

  return (
    <div className="relative flex flex-col items-center">
      {skill.is_current && !open && (
        <span className="absolute -top-9 animate-bounce rounded-duo border-2 border-line bg-surface px-3 py-1 text-sm font-extrabold uppercase tracking-wider text-feather">
          Start
        </span>
      )}
      <div className="relative h-[88px] w-[88px]">
        {!locked && (
          <svg viewBox="0 0 88 88" className="absolute inset-0 -rotate-90">
            <circle cx="44" cy="44" r="40" fill="none" strokeWidth="6" className="stroke-line" />
            {pct > 0 && (
              <circle
                cx="44" cy="44" r="40" fill="none" strokeWidth="6" strokeLinecap="round"
                pathLength={100} strokeDasharray={`${pct} 100`} className="stroke-bee"
              />
            )}
          </svg>
        )}
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-label={skill.title}
          style={locked ? undefined : { backgroundColor: completed ? GOLD : color }}
          className={cn(
            "absolute inset-[10px] flex items-center justify-center rounded-full text-3xl",
            "shadow-[0_6px_0_rgba(0,0,0,0.25)] transition-transform duration-75 active:translate-y-1.5 active:shadow-none",
            "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-macaw",
            locked && "bg-line",
          )}
        >
          <span className={cn(locked && "opacity-60")}>{locked ? (
              <Icon name="lock" size={36} className="opacity-70" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`/skills/${skill.icon}.svg`} alt="" width={52} height={52} draggable={false} />
            )}
          </span>
        </button>
        {skill.level_completed > 0 && (
          <span className="absolute -bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full border-2 border-line bg-surface px-2 text-xs font-extrabold">
            <Icon name="crown" size={16} /> {skill.level_completed}
          </span>
        )}
      </div>
      {open && <Popover skill={skill} color={color} />}
    </div>
  );
}

function Popover({ skill, color }: { skill: Skill; color: string }) {
  const router = useRouter();
  return (
    <div className="absolute left-1/2 top-full z-20 mt-5 w-56 -translate-x-1/2">
      <div className="animate-pop rounded-duo border-2 border-line bg-surface p-4 text-center shadow-lg">
        <h3 className="text-lg font-extrabold" style={{ color: skill.state === "locked" ? undefined : color }}>
          {skill.title}
        </h3>
        {skill.state === "locked" && (
          <>
            <p className="mb-3 mt-1 text-sm font-bold text-ink-soft">Complete the previous skills to unlock this one.</p>
            <Button3D full disabled>Locked</Button3D>
          </>
        )}
        {skill.state === "available" && skill.next_lesson_id && (
          <>
            <p className="mb-3 mt-1 text-sm font-bold text-ink-soft">
              Level {skill.level_completed + 1} of {skill.total_levels}
            </p>
            <Button3D full onClick={() => router.push(`/lesson/${skill.next_lesson_id}`)}>Start</Button3D>
          </>
        )}
        {skill.state === "completed" && (
          <>
            <p className="mb-3 mt-1 text-sm font-bold text-ink-soft">Skill complete! Ready for a challenge?</p>
            {skill.legendary_lesson_id && (
              <Button3D full variant="super" onClick={() => router.push(`/lesson/${skill.legendary_lesson_id}`)}>
                Legendary
              </Button3D>
            )}
          </>
        )}
      </div>
    </div>
  );
}