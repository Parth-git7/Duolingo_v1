"use client";

import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { useMe } from "@/lib/queries";

function Stat({
  icon,
  value,
  className,
  title,
  href,
}: {
  icon: IconName;
  value?: number;
  className: string;
  title?: string;
  href?: string;
}) {
  const content = (
    <>
      <Icon name={icon} size={26} />
      {value ?? "–"}
    </>
  );
  const classes = cn("flex items-center gap-1.5 text-lg font-extrabold", href && "transition-transform hover:scale-105", className);
  return href ? (
    <Link href={href} title={title} className={classes}>
      {content}
    </Link>
  ) : (
    <span title={title} className={classes}>
      {content}
    </span>
  );
}

export function StatsBar({ className }: { className?: string }) {
  const { data } = useMe();
  const s = data?.stats;
  const wait = s?.hearts.next_heart_in_seconds;
  return (
    <div className={cn("flex items-center gap-5", className)}>
      <Icon name="spain" size={36} />
      <Stat icon={s?.streak.count ? "flame" : "flame-off"} value={s?.streak.count} className={s?.streak.count ? "text-fox" : "text-hare"} title="Day streak" />
      <Stat icon="xp-bolt" value={s?.total_xp} className="text-bee-dark" title="Total XP" />
      <Stat icon="gem" value={s?.gems} className="text-macaw" title="Gems" href="/shop" />
      <Stat
        icon={s?.hearts.hearts ? "heart" : "heart-empty"}
        value={s?.hearts.hearts}
        className="text-cardinal"
        title={wait ? `Next heart in ${Math.ceil(wait / 60)} min` : "Hearts"}
        href="/shop"
      />
    </div>
  );
}