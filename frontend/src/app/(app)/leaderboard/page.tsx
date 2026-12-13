"use client";

import { Fragment, useEffect, useRef } from "react";
import { LeagueEmblem } from "@/components/leaderboard/LeagueEmblem";
import { Avatar } from "@/components/ui/Avatar";
import { PageError, PageSkeleton } from "@/components/ui/QueryStates";
import { cn } from "@/lib/cn";
import { LEAGUES } from "@/lib/constants";
import { useLeaderboard } from "@/lib/queries";
import { EmptyState } from "@/components/ui/EmptyState";
import { Mascot } from "@/components/ui/Mascot";

const PODIUM = ["text-bee-dark", "text-hare", "text-fox"]; // gold, silver, bronze

export default function LeaderboardPage() {
  const { data, isPending, isError, refetch } = useLeaderboard();
  const rail = useRef<HTMLDivElement>(null);
  const current = data?.league.name;

  // centre the current league in the emblem strip
  useEffect(() => {
    const box = rail.current;
    const el = box?.querySelector<HTMLElement>("[data-active]");
    if (box && el) box.scrollLeft = el.offsetLeft - (box.clientWidth - el.clientWidth) / 2;
  }, [current]);

  if (isPending) return <PageSkeleton />;
  if (isError) return <PageError onRetry={() => refetch()} />;

  
    const { league, entries, promotion_zone: zone, my_rank: myRank, days_left: daysLeft, promoted_from: promotedFrom } = data;
  return (
    <div className="pb-6 pt-6">
      <div ref={rail} className="relative mx-auto flex w-fit max-w-full gap-3 overflow-x-auto py-3">
        {LEAGUES.map((name) => (
          <div key={name} data-active={name === league.name ? "" : undefined}>
            <LeagueEmblem name={name} size={name === league.name ? 72 : 56} active={name === league.name} className={name === league.name ? "" : "mt-2"} />
          </div>
        ))}
      </div>

        {promotedFrom && (
          <div className="mb-6 flex animate-pop items-center gap-3 rounded-duo border-2 border-feather bg-correct-bg p-4 font-extrabold text-correct">
            <Mascot pose="celebrate" size={48} className="shrink-0" />
            <p>You were promoted from {promotedFrom} to {league.name}!</p>
          </div>
        )}
      <header className="mb-6 text-center">
        <h1 className="text-3xl font-extrabold">{league.name} League</h1>
        <p className="mt-1 font-bold text-ink-soft">Top {zone} advance to the next league</p>
        <p className="mt-1 text-sm font-extrabold uppercase tracking-wider text-bee-dark">
          {daysLeft} {daysLeft === 1 ? "day" : "days"} left
        </p>
        <p className={cn("mt-3 font-extrabold", myRank <= zone ? "text-feather-dark" : "text-ink-soft")}>
          {myRank <= zone ? `You're #${myRank}, in the promotion zone!` : `You're #${myRank}. Earn XP to climb into the top ${zone}.`}
        </p>
      </header>

        {entries.length === 0 ? (
        <EmptyState pose="thinking" title="No one's here yet" body="Finish a lesson to join this week's league." />
      ) : (
        <ol className="space-y-1">
        {entries.map((e) => (
          <Fragment key={e.user_id}>
            <li
              aria-current={e.is_me ? "true" : undefined}
              className={cn("flex items-center gap-4 rounded-duo px-4 py-3", e.is_me && "bg-macaw/10 ring-2 ring-macaw/40")}
            >
              <span className={cn("w-7 text-center text-lg font-extrabold", e.rank <= 3 ? PODIUM[e.rank - 1] : "text-ink-soft")}>{e.rank}</span>
              <Avatar name={e.display_name} avatar={e.avatar} size={44} />
              <span className="min-w-0 flex-1 truncate font-extrabold">
                {e.display_name}
                {e.is_me && <span className="ml-2 text-sm font-bold text-macaw">(You)</span>}
              </span>
              <span className="font-bold tabular-nums text-ink-soft">{e.weekly_xp} XP</span>
            </li>
            {e.rank === zone && (
              <li role="separator" className="flex items-center gap-3 py-3 text-sm font-extrabold uppercase tracking-wider text-feather-dark">
                <span className="h-0.5 flex-1 bg-line" />
                ▲ Promotion zone ▲
                <span className="h-0.5 flex-1 bg-line" />
              </li>
            )}
          </Fragment>
        ))}
      </ol>)}
    </div>
  );
}