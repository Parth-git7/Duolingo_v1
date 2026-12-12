"use client";

import { LeagueEmblem } from "@/components/leaderboard/LeagueEmblem";
import { AchievementCard } from "@/components/profile/AchievementCard";
import { Avatar } from "@/components/ui/Avatar";
import { Icon } from "@/components/ui/Icon";
import { PageError, PageSkeleton } from "@/components/ui/QueryStates";
import { useAchievements, useLeaderboard, useMe } from "@/lib/queries";
import { EmptyState } from "@/components/ui/EmptyState";

function StatTile({ icon, value, label }: { icon: React.ReactNode; value: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-3 rounded-duo border-2 border-line p-4">
      {icon}
      <div className="min-w-0">
        <p className="truncate text-xl font-extrabold">{value}</p>
        <p className="text-sm font-bold text-ink-soft">{label}</p>
      </div>
    </div>
  );
}

const joinedFmt = new Intl.DateTimeFormat("en", { month: "long", year: "numeric" });

export default function ProfilePage() {
  const me = useMe();
  const league = useLeaderboard();
  const achievements = useAchievements();

  if (me.isPending) return <PageSkeleton />;
  if (me.isError) return <PageError onRetry={() => me.refetch()} />;

  const m = me.data;
  const streak = m.stats.streak;
  const unlocked = achievements.data?.filter((a) => a.unlocked).length ?? 0;

  return (
    <div className="pb-6 pt-6">
      <header className="flex items-center gap-5 border-b-2 border-line pb-6">
        <Avatar name={m.display_name} avatar={m.avatar} size={96} className="border-4 border-line" />
        <div className="min-w-0">
          <h1 className="truncate text-3xl font-extrabold">{m.display_name}</h1>
          <p className="font-bold text-ink-soft">@{m.username}</p>
          <p className="mt-1 text-sm font-bold text-ink-soft">
            Joined {joinedFmt.format(new Date(m.joined_at))}
            {m.course && ` · ${m.course.flag} ${m.course.title}`}
          </p>
        </div>
      </header>

      <h2 className="mb-3 mt-6 text-xl font-extrabold">Statistics</h2>
      <div className="grid grid-cols-2 gap-3">
        <StatTile icon={<Icon name={streak.count ? "flame" : "flame-off"} size={36} />} value={streak.count} label="Day streak" />
        <StatTile icon={<Icon name="xp-bolt" size={36} />} value={m.stats.total_xp} label="Total XP" />
        <StatTile
          icon={league.data ? <LeagueEmblem name={league.data.league.name} size={36} /> : <span className="h-9 w-9" />}
          value={league.data?.league.name ?? "–"}
          label="Current league"
        />
        <StatTile icon={<Icon name="trophy" size={36} />} value={streak.longest} label="Longest streak" />
      </div>

      <div className="mb-3 mt-8 flex items-baseline justify-between">
        <h2 className="text-xl font-extrabold">Achievements</h2>
        {achievements.data && (
          <span className="text-sm font-extrabold text-ink-soft">{unlocked} / {achievements.data.length} unlocked</span>
        )}
      </div>
      {achievements.isPending && <PageSkeleton rows={3} />}
      {achievements.isError && <PageError message="Couldn't load achievements." onRetry={() => achievements.refetch()} />}
      {achievements.data && (
        <div className="grid gap-3 sm:grid-cols-2">
          {achievements.data && achievements.data.length === 0 && (
            <EmptyState pose="sleepy" title="No achievements yet" body="Complete lessons to start earning badges." />
          )}
          {achievements.data && achievements.data.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2">
              {achievements.data.map((a) => <AchievementCard key={a.code} a={a} />)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}