"use client";

import { Icon, type IconName } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { useMe } from "@/lib/queries";

function Stat({ icon, value, className, title }: { icon: IconName; value?: number; className: string; title?: string }) {
  return (
    <span title={title} className={cn("flex items-center gap-1.5 text-lg font-extrabold", className)}>
      <Icon name={icon} size={26} />
      {value ?? "–"}
    </span>
  );
}

export function StatsBar({ className }: { className?: string }) {
  const { data } = useMe();
  const s = data?.stats;
  const wait = s?.hearts.next_heart_in_seconds;
  return (
    <div className={cn("flex items-center gap-5", className)}>
      <span className="text-2xl">{data?.course?.flag ?? "🌐"}</span>
      <Stat icon={s?.streak.count ? "flame" : "flame-off"} value={s?.streak.count} className={s?.streak.count ? "text-fox" : "text-hare"} title="Day streak" />
      <Stat icon="xp-bolt" value={s?.total_xp} className="text-bee-dark" title="Total XP" />
      <Stat icon="gem" value={s?.gems} className="text-macaw" title="Gems" />
      <Stat
        icon={s?.hearts.hearts ? "heart" : "heart-empty"}
        value={s?.hearts.hearts}
        className="text-cardinal"
        title={wait ? `Next heart in ${Math.ceil(wait / 60)} min` : "Hearts"}
      />
    </div>
  );
}