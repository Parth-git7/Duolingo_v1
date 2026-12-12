"use client";

import confetti from "canvas-confetti";
import { useEffect } from "react";
import { Button3D } from "@/components/ui/Button3D";
import { Icon } from "@/components/ui/Icon";
import { Mascot } from "@/components/ui/Mascot";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { cn } from "@/lib/cn";
import { playSfx } from "@/lib/sound";
import type { CompleteOut } from "@/lib/types";

const mmss = (ms: number) => {
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

const TONES = {
  bee: { box: "border-bee bg-bee", text: "text-bee-dark" },
  feather: { box: "border-feather bg-feather", text: "text-feather-dark" },
  macaw: { box: "border-macaw bg-macaw", text: "text-macaw-dark" },
} as const;

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode; // was: string (emoji)
  tone: keyof typeof TONES;
}

function StatCard({ label, value, icon, tone }: StatCardProps) {
  const t = TONES[tone];
  return (
    <div className={cn("flex-1 overflow-hidden rounded-duo border-2", t.box)}>
      <p className="py-1 text-center text-xs font-extrabold uppercase tracking-wider text-white">{label}</p>
      <div className={cn("flex items-center justify-center gap-1.5 rounded-t-xl bg-surface py-3 text-xl font-extrabold", t.text)}>
        {icon}
        {value}
      </div>
    </div>
  );
}

interface RowProps {
  icon: React.ReactNode; // was: string (emoji)
  title: string;
  sub?: string;
  children?: React.ReactNode;
}

function Row({ icon, title, sub, children }: RowProps) {
  return (
    <div className="flex items-center gap-4 rounded-duo border-2 border-line p-4">
      <span className="flex w-10 shrink-0 justify-center">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="font-extrabold">{title}</p>
        {sub && <p className="text-sm font-bold text-ink-soft">{sub}</p>}
        {children}
      </div>
    </div>
  );
}

interface Props { data: CompleteOut; legendary: boolean; onContinue: () => void }

export function CompleteScreen({ data, legendary, onContinue }: Props) {
  const { skill, streak, daily_goal: goal } = data;

  useEffect(() => {
    playSfx("complete");
    const timers: ReturnType<typeof setTimeout>[] = [];
    if (data.goal_reached_now) timers.push(setTimeout(() => playSfx("goal"), 1200));
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const colors = ["#58CC02", "#1CB0F6", "#FFC800", "#FF9600", "#CE82FF"];
      confetti({ particleCount: 90, spread: 80, origin: { y: 0.35 }, colors });
      timers.push(setTimeout(() => confetti({ particleCount: 60, angle: 60, spread: 70, origin: { x: 0, y: 0.6 }, colors }), 250));
      timers.push(setTimeout(() => confetti({ particleCount: 60, angle: 120, spread: 70, origin: { x: 1, y: 0.6 }, colors }), 400));
    }
    return () => timers.forEach(clearTimeout);
  }, [data.goal_reached_now]);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-surface">
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center gap-6 px-4 py-10 text-center">
        <Mascot pose="celebrate" size={160} className="animate-pop" />
        <h1 className="text-3xl font-extrabold text-bee">{legendary ? "Legendary complete!" : "Lesson complete!"}</h1>

        <div className="flex w-full gap-3">
          <StatCard label="Total XP" value={data.xp_earned} icon={<Icon name="xp-bolt" size={22} />} tone="bee" />
          <StatCard label={data.accuracy === 100 ? "Amazing" : "Good"} value={`${data.accuracy}%`} icon={<Icon name="target" size={22} />} tone="feather" />
          <StatCard label="Time" value={mmss(data.duration_ms)} icon={<span aria-hidden>⏱️</span>} tone="macaw" />
        </div>
        {data.bonus_xp > 0 && <p className="font-extrabold text-fox">Perfect lesson bonus: +{data.bonus_xp} XP</p>}

        <div className="w-full space-y-3 text-left">
          {streak.extended_today && (
            <Row icon={<Icon name="flame" size={36} />} title={`${streak.count} day streak`} sub="You're on fire! Come back tomorrow to keep it going." />
          )}
          <Row
            icon={<Icon name={goal.reached ? "goal-check" : "goal-bolt"} size={36} />}
            title={data.goal_reached_now ? "Daily goal reached!" : goal.reached ? "Daily goal complete" : "Daily goal"}
            sub={`${Math.min(goal.xp_today, goal.goal)} / ${goal.goal} XP today`}
          >
            <ProgressBar value={(100 * goal.xp_today) / goal.goal} color="bg-bee" className="mt-2" />
          </Row>
          {!legendary && (
            <Row
              icon={<Icon name={skill.skill_completed ? "crown" : "crown-off"} size={36} />}
              title={skill.skill_completed ? "Skill complete!" : `Crown ${skill.level_completed} of ${skill.total_levels}`}
              sub={skill.unlocked_skill_id ? "You unlocked a new skill!" : undefined}
            />
          )}
          {data.new_achievements.map((a) => (
            <Row key={a.code} icon={<Icon name="trophy" size={36} />} title={`Achievement unlocked: ${a.title}`} sub={a.description} />
          ))}
        </div>
      </main>
      <footer className="border-t-2 border-line px-4 py-4 sm:py-6">
        <div className="mx-auto max-w-xl">
          <Button3D full autoFocus onClick={onContinue}>Continue</Button3D>
        </div>
      </footer>
    </div>
  );
}