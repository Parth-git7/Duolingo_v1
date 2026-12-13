"use client";

import { Button3D } from "@/components/ui/Button3D";
import { Icon } from "@/components/ui/Icon";
import { Mascot } from "@/components/ui/Mascot";
import { PageError, PageSkeleton } from "@/components/ui/QueryStates";
import { ApiError } from "@/lib/api";
import { REFILL_COST_GEMS } from "@/lib/constants";
import { waitLabel } from "@/lib/format";
import { useRefillHearts } from "@/lib/lessonApi";
import { useMe } from "@/lib/queries";
import { toast } from "@/lib/toast";

function ComingSoon() {
  return <span className="rounded-full bg-white/25 px-3 py-1 text-xs font-extrabold uppercase tracking-wider">Coming soon</span>;
}

export default function ShopPage() {
  const { data: me, isPending, isError, refetch } = useMe();
  const refill = useRefillHearts();

  if (isPending) return <PageSkeleton rows={3} />;
  if (isError) return <PageError onRetry={() => refetch()} />;

  const { hearts, gems } = me.stats;
  const full = hearts.hearts >= hearts.max_hearts;
  const canAfford = gems >= REFILL_COST_GEMS;

  const onRefill = () =>
    refill.mutate(undefined, {
      onSuccess: () => toast.success("Hearts refilled!"),
      onError: (e) => toast.error(e instanceof ApiError ? e.message : "Something went wrong"),
    });

  return (
    <div className="space-y-5 pb-6 pt-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold">Shop</h1>
        <span className="flex items-center gap-2 text-xl font-extrabold text-macaw">
          <Icon name="gem" size={30} /> {gems}
        </span>
      </header>

      <section className="rounded-duo border-2 border-line p-5">
        <h2 className="text-xl font-extrabold">Refill hearts</h2>
        <p className="mt-1 font-bold text-ink-soft">Get back to full hearts and keep your lesson going.</p>
        <div className="my-4 flex items-center gap-1.5" aria-label={`${hearts.hearts} of ${hearts.max_hearts} hearts`}>
          {Array.from({ length: hearts.max_hearts }, (_, i) => (
            <Icon key={i} name={i < hearts.hearts ? "heart" : "heart-empty"} size={36} />
          ))}
        </div>
        {!full && hearts.next_heart_in_seconds != null && (
          <p className="mb-4 text-sm font-extrabold text-cardinal">Next heart in {waitLabel(hearts.next_heart_in_seconds)}</p>
        )}
        <Button3D full variant="secondary" disabled={full || !canAfford || refill.isPending} onClick={onRefill}>
          {full ? (
            "Hearts are full"
          ) : !canAfford ? (
            `Need ${REFILL_COST_GEMS - gems} more gems`
          ) : (
            <span className="inline-flex items-center justify-center gap-2">
              Refill · {REFILL_COST_GEMS} <Icon name="gem" size={20} />
            </span>
          )}
        </Button3D>
      </section>

      <section className="flex items-center justify-between gap-4 rounded-duo border-2 border-beetle-dark bg-beetle p-5 text-white">
        <div className="flex items-center gap-4">
          <div
            className="shrink-0 rounded-full bg-bee/20 p-2"
            style={{ filter: "hue-rotate(-48deg) saturate(1.35) brightness(1.08) drop-shadow(0 0 12px rgba(255,200,0,0.45))" }}
          >
            <Mascot pose="celebrate" size={64} animate={false} />
          </div>
          <div>
            <h2 className="text-xl font-extrabold">Go Super</h2>
            <p className="font-bold text-white/90">Unlimited hearts and no ads.</p>
          </div>
        </div>
        <ComingSoon />
      </section>

      <section className="rounded-duo border-2 border-line p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold">Gem packs</h2>
          <span className="rounded-full bg-surface-2 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-ink-soft">Coming soon</span>
        </div>
        <div className="grid grid-cols-3 gap-3 opacity-60">
          {[500, 1200, 2500].map((n) => (
            <div key={n} className="flex flex-col items-center gap-1 rounded-duo border-2 border-line py-4">
              <Icon name="gem" size={36} />
              <span className="font-extrabold">{n}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}