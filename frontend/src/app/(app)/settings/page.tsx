"use client";

import { DevTools } from "@/components/settings/DevTools";
import { PageError, PageSkeleton } from "@/components/ui/QueryStates";
import { Toggle } from "@/components/ui/Toggle";
import { cn } from "@/lib/cn";
import { DAILY_GOALS } from "@/lib/constants";
import { useMe, useUpdateSettings } from "@/lib/queries";
import { playSfx, setSoundEnabled } from "@/lib/sound";
import { toast } from "@/lib/toast";
import type { SettingsPatch } from "@/lib/types";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 text-xl font-extrabold">{title}</h2>
      {children}
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-4">
      <span className="font-extrabold">{label}</span>
      {children}
    </div>
  );
}

const Pill = () => (
  <span className="rounded-full bg-surface-2 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-ink-soft">Coming soon</span>
);

export default function SettingsPage() {
  const { data: me, isPending, isError, refetch } = useMe();
  const update = useUpdateSettings();

  if (isPending) return <PageSkeleton rows={4} />;
  if (isError) return <PageError onRetry={() => refetch()} />;

  const save = (patch: SettingsPatch, message?: string) =>
    update.mutate(patch, { onSuccess: () => message && toast.success(message) });

  const onSound = (on: boolean) => {
    setSoundEnabled(on); // apply now so the confirmation tick can play
    save({ sound_on: on });
    if (on) playSfx("tap");
  };

  return (
    <div className="pb-6 pt-6">
      <h1 className="mb-6 text-2xl font-extrabold">Settings</h1>

      <Section title="Daily goal">
        <div role="radiogroup" aria-label="Daily XP goal" className="grid grid-cols-2 gap-3">
          {DAILY_GOALS.map((g) => {
            const selected = me.daily_goal_xp === g.xp;
            return (
              <button
                key={g.xp}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => !selected && save({ daily_goal_xp: g.xp }, `Daily goal set to ${g.xp} XP`)}
                className={cn(
                  "rounded-duo border-2 border-b-4 px-4 py-4 text-left transition-colors active:translate-y-[2px] active:border-b-2",
                  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-macaw",
                  selected ? "border-macaw bg-macaw/10 text-macaw" : "border-line bg-surface hover:bg-surface-2",
                )}
              >
                <p className="text-lg font-extrabold">{g.xp} XP / day</p>
                <p className={cn("text-sm font-bold", selected ? "text-macaw" : "text-ink-soft")}>{g.label}</p>
              </button>
            );
          })}
        </div>
      </Section>

      <Section title="Preferences">
        <div className="divide-y-2 divide-line rounded-duo border-2 border-line">
          <Row label="Sound effects">
            <Toggle checked={me.sound_on} onChange={onSound} label="Sound effects" />
          </Row>
          <Row label="Dark mode">
            <Toggle checked={me.dark_mode} onChange={(on) => save({ dark_mode: on })} label="Dark mode" />
          </Row>
        </div>
      </Section>

      <Section title="Account">
        <div className="divide-y-2 divide-line rounded-duo border-2 border-line">
          <Row label="Display name"><span className="font-bold text-ink-soft">{me.display_name}</span></Row>
          <Row label="Username"><span className="font-bold text-ink-soft">@{me.username}</span></Row>
          <Row label="Course"><span className="font-bold text-ink-soft">{me.course ? `${me.course.flag} ${me.course.title}` : "–"}</span></Row>
          <Row label="Email"><Pill /></Row>
          <Row label="Password"><Pill /></Row>
          <Row label="Sign out"><Pill /></Row>
        </div>
      </Section>

      <DevTools />
    </div>
  );
}