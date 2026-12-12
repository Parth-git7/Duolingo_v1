"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { useMe } from "@/lib/queries";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Mascot } from "@/components/ui/Mascot";
import { StatsBar } from "./StatsBar";
import { Icon } from "@/components/ui/Icon";

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-duo border-2 border-line p-4">
      <h2 className="mb-3 text-lg font-extrabold">{title}</h2>
      {children}
    </section>
  );
}

function DailyGoalCard() {
  const goal = useMe().data?.stats.daily_goal;
  if (!goal) return <div className="h-28 animate-pulse rounded-duo bg-surface-2" />;
  return (
    <Card title="Daily goal">
      <div className="flex items-center gap-3">
        <Icon name={goal.reached ? "goal-check" : "goal-bolt"} size={40} />
        <div className="flex-1">
          <div className="mb-1 flex justify-between text-sm font-bold text-ink-soft">
            <span>Earn {goal.goal} XP</span>
            <span>{Math.min(goal.xp_today, goal.goal)}/{goal.goal}</span>
          </div>
          <ProgressBar value={(100 * goal.xp_today) / goal.goal} color="bg-bee" />
        </div>
      </div>
    </Card>
  );
}

function WeekCard() {
  const week = useMe().data?.week;
  if (!week) return <div className="h-28 animate-pulse rounded-duo bg-surface-2" />;
  return (
    <Card title="This week">
      <div className="flex justify-between">
        {week.map((d) => (
          <div key={d.day} className="flex flex-col items-center gap-1.5 text-xs font-bold text-ink-soft">
            <span className={cn(d.is_today && "text-macaw")}>{d.label}</span>
            <span
              className={cn(
                "h-7 w-7 rounded-full border-2",
                d.goal_met ? "border-fox bg-fox" : d.is_today ? "border-macaw" : "border-line",
              )}
            />
          </div>
        ))}
      </div>
    </Card>
  );
}

function SuperCard() {
  return (
    <Link
      href="/shop"
      className="flex min-h-[240px] flex-col justify-between rounded-duo border-2 border-beetle-dark bg-beetle p-5 text-white transition-[filter,transform] hover:brightness-105 active:translate-y-0.5"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-extrabold">Go Super</h2>
          <span className="shrink-0 rounded-full bg-white/25 px-3 py-1 text-xs font-extrabold uppercase tracking-wider">
            Coming soon
          </span>
        </div>
        <p className="mt-1 text-sm font-bold text-white/90">Unlimited hearts and no ads.</p>
      </div>
      <div className="mt-4 flex justify-center">
        <div
          className="rounded-full bg-bee/20 p-3"
          style={{ filter: "hue-rotate(-48deg) saturate(1.35) brightness(1.08) drop-shadow(0 0 14px rgba(255,200,0,0.45))" }}
        >
          <Mascot pose="celebrate" size={120} animate={false} />
        </div>
      </div>
    </Link>
  );
}

export function RightRail() {
  const pathname = usePathname();
  return (
    <aside className="sticky top-0 hidden w-[340px] shrink-0 flex-col gap-4 self-start py-6 xl:flex">
      <StatsBar className="justify-between px-1" />
      <DailyGoalCard />
      <WeekCard />
      {pathname.startsWith("/learn") && <SuperCard />}
    </aside>
  );
}