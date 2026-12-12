"use client";

import confetti from "canvas-confetti";
import { useEffect, useMemo, useState } from "react";
import { Button3D } from "@/components/ui/Button3D";
import { Icon } from "@/components/ui/Icon";
import { Mascot } from "@/components/ui/Mascot";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { cn } from "@/lib/cn";
import { useMe } from "@/lib/queries";
import { playSfx } from "@/lib/sound";
import type { CompleteOut } from "@/lib/types";
import { FlameAnimation } from "./FlameAnimation";
import { LottiePlayer } from "@/components/ui/LottiePlayer";

type StepId = "xp" | "streak" | "goal" | "rewards";

const COLORS = ["#58CC02", "#1CB0F6", "#FFC800", "#FF9600", "#CE82FF"];
const MILESTONES: Record<number, string> = {
  3: "Wildfire! Three days in a row.",
  7: "One whole week. Blaze!",
  14: "Two weeks strong!",
  30: "Inferno! A month of learning.",
};

const mmss = (ms: number) => {
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

function burst(big: boolean) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  confetti({ particleCount: big ? 110 : 60, spread: 80, origin: { y: 0.35 }, colors: COLORS });
  if (big) {
    setTimeout(() => confetti({ particleCount: 60, angle: 60, spread: 70, origin: { x: 0, y: 0.6 }, colors: COLORS }), 250);
    setTimeout(() => confetti({ particleCount: 60, angle: 120, spread: 70, origin: { x: 1, y: 0.6 }, colors: COLORS }), 400);
  }
}

const TONES = {
  bee: { box: "border-bee bg-bee", text: "text-bee-dark" },
  feather: { box: "border-feather bg-feather", text: "text-feather-dark" },
  macaw: { box: "border-macaw bg-macaw", text: "text-macaw-dark" },
} as const;

function StatCard({ label, value, icon, tone, delay }: { label: string; value: string | number; icon: React.ReactNode; tone: keyof typeof TONES; delay: number }) {
  const t = TONES[tone];
  return (
    <div className={cn("flex-1 animate-rise overflow-hidden rounded-duo border-2", t.box)} style={{ animationDelay: `${delay}ms` }}>
      <p className="py-1 text-center text-[11px] font-extrabold uppercase tracking-wider text-white sm:text-xs">{label}</p>
      <div className={cn("flex items-center justify-center gap-1.5 rounded-t-xl bg-surface py-3 text-lg font-extrabold sm:text-xl", t.text)}>
        {icon}
        {value}
      </div>
    </div>
  );
}

function Row({ icon, title, sub, delay = 0, children }: { icon: React.ReactNode; title: string; sub?: string; delay?: number; children?: React.ReactNode }) {
  return (
    <div className="flex animate-rise items-center gap-4 rounded-duo border-2 border-line p-4 text-left" style={{ animationDelay: `${delay}ms` }}>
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
  const week = useMe().data?.week;
  const [index, setIndex] = useState(0);

  // Which screens to show, in order. Streak/goal only appear when something actually happened.
  const steps = useMemo<StepId[]>(() => {
    const s: StepId[] = ["xp"];
    if (streak.extended_today) s.push("streak");
    if (data.goal_reached_now) s.push("goal");
    if (!legendary || data.new_achievements.length > 0) s.push("rewards");
    return s;
  }, [streak.extended_today, data.goal_reached_now, data.new_achievements.length, legendary]);

  const step = steps[index];
  const isLast = index === steps.length - 1;

  useEffect(() => {
    if (step === "xp") { playSfx("complete"); burst(true); }
    if (step === "streak") playSfx("complete");
    if (step === "goal") { playSfx("goal"); burst(true); }
  }, [step]);

  const next = () => (isLast ? onContinue() : setIndex((i) => i + 1));

  return (
    <div className="flex min-h-[100dvh] flex-col bg-surface">
      {steps.length > 1 && (
        <div className="mx-auto flex w-full max-w-xl justify-center gap-2 px-4 pt-6" aria-hidden>
          {steps.map((s, i) => (
            <span key={s} className={cn("h-2 flex-1 rounded-full transition-colors", i <= index ? "bg-feather" : "bg-line")} />
          ))}
        </div>
      )}

      <main key={step} className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-6 px-4 py-8 text-center">
        {step === "xp" && (
          <>
            <Mascot pose="celebrate" size={160} className="animate-pop" />
            <h1 className="animate-rise text-3xl font-extrabold text-bee">{legendary ? "Legendary complete!" : "Lesson complete!"}</h1>
            <div className="flex w-full gap-3">
              <StatCard label="Total XP" value={data.xp_earned} icon={<Icon name="xp-bolt" size={22} />} tone="bee" delay={150} />
              <StatCard label={data.accuracy === 100 ? "Amazing" : "Good"} value={`${data.accuracy}%`} icon={<Icon name="target" size={22} />} tone="feather" delay={300} />
              <StatCard label="Time" value={mmss(data.duration_ms)} icon={<span aria-hidden>⏱️</span>} tone="macaw" delay={450} />
            </div>
            {data.bonus_xp > 0 && (
              <p className="animate-rise font-extrabold text-fox" style={{ animationDelay: "600ms" }}>
                Perfect lesson bonus: +{data.bonus_xp} XP
              </p>
            )}
          </>
        )}

        {step === "streak" && (
          <>
            <LottiePlayer
                src="/lottie/flame.json"
                loop
                className="h-[180px] w-[180px]"
                fallback={<FlameAnimation size={180} />}
            />
            <div className="animate-rise" style={{ animationDelay: "150ms" }}>
              <h1 className="text-5xl font-extrabold text-fox">{streak.count}</h1>
              <p className="text-2xl font-extrabold text-fox">day streak!</p>
            </div>
            <p className="max-w-xs animate-rise font-bold text-ink-soft" style={{ animationDelay: "300ms" }}>
              {MILESTONES[streak.count] ?? "You're on fire! Come back tomorrow to keep it going."}
            </p>
            {week && (
              <div className="flex w-full animate-rise justify-between rounded-duo border-2 border-line p-4" style={{ animationDelay: "450ms" }}>
                {week.map((d) => {
                  const done = d.xp > 0 || d.is_today;
                  return (
                    <div key={d.day} className="flex flex-col items-center gap-1.5 text-xs font-bold text-ink-soft">
                      <span className={cn(d.is_today && "text-fox")}>{d.label}</span>
                      <span className={cn("flex h-7 w-7 items-center justify-center rounded-full border-2", done ? "border-fox bg-fox" : "border-line")}>
                        {done && <Icon name="check" size={16} />}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {step === "goal" && (
          <>
            <Icon name="goal-check" size={140} className="animate-pop" />
            <h1 className="animate-rise text-3xl font-extrabold text-feather-dark" style={{ animationDelay: "150ms" }}>Daily goal reached!</h1>
            <div className="w-full animate-rise" style={{ animationDelay: "300ms" }}>
              <p className="mb-2 font-extrabold text-ink-soft">{Math.min(goal.xp_today, goal.goal)} / {goal.goal} XP today</p>
              <ProgressBar value={100} color="bg-bee" />
            </div>
            <Mascot pose="happy" size={96} className="animate-rise" />
          </>
        )}

        {step === "rewards" && (
          <>
            {data.new_achievements.length > 0 ? (
            <LottiePlayer
                    src="/lottie/trophy.json"
                    className="h-40 w-40"
                    fallback={<Icon name="trophy" size={96} />}
                />
                ) : (
                <Mascot pose="determined" size={120} className="animate-pop" />
            )}
            <h1 className="animate-rise text-2xl font-extrabold">Your progress</h1>
            <div className="w-full space-y-3">
              {!legendary && (
                <Row
                  delay={150}
                  icon={<Icon name={skill.skill_completed ? "crown" : "crown-off"} size={36} />}
                  title={skill.skill_completed ? "Skill complete!" : `Crown ${skill.level_completed} of ${skill.total_levels}`}
                  sub={skill.unlocked_skill_id ? "You unlocked a new skill!" : undefined}
                />
              )}
              {!goal.reached && (
                <Row delay={300} icon={<Icon name="goal-bolt" size={36} />} title="Daily goal" sub={`${goal.xp_today} / ${goal.goal} XP today`}>
                  <ProgressBar value={(100 * goal.xp_today) / goal.goal} color="bg-bee" className="mt-2" />
                </Row>
              )}
              {data.new_achievements.map((a, i) => (
                <Row key={a.code} delay={450 + i * 150} icon={<Icon name="trophy" size={36} />} title={`Achievement unlocked: ${a.title}`} sub={a.description} />
              ))}
            </div>
          </>
        )}
      </main>

      <footer className="border-t-2 border-line px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:py-6">
        <div className="mx-auto max-w-xl">
          <Button3D full autoFocus onClick={next}>Continue</Button3D>
        </div>
      </footer>
    </div>
  );
}