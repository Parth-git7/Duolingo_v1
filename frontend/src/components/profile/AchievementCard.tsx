import { ProgressBar } from "@/components/ui/ProgressBar";
import { cn } from "@/lib/cn";
import type { AchievementStatus } from "@/lib/types";

export function AchievementCard({ a }: { a: AchievementStatus }) {
  return (
    <div className={cn("flex items-center gap-4 rounded-duo border-2 border-line p-4", !a.unlocked && "bg-surface-2/60")}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/achievements/${a.code}.svg`}
        alt=""
        width={64}
        height={64}
        draggable={false}
        className={cn("shrink-0", !a.unlocked && "opacity-50 grayscale")}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-extrabold">{a.title}</h3>
          {a.unlocked && <span className="text-xs font-extrabold uppercase tracking-wider text-feather-dark">Unlocked</span>}
        </div>
        <p className="text-sm font-bold text-ink-soft">{a.description}</p>
        <div className="mt-2 flex items-center gap-2">
          <ProgressBar value={(100 * a.progress) / a.threshold} color={a.unlocked ? "bg-feather" : "bg-bee"} className="h-3 flex-1" />
          <span className="text-xs font-extrabold tabular-nums text-ink-soft">{a.progress}/{a.threshold}</span>
        </div>
      </div>
    </div>
  );
}