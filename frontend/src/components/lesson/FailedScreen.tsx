"use client";

import { Button3D } from "@/components/ui/Button3D";
import { Mascot, type Pose } from "@/components/ui/Mascot";
import { ApiError } from "@/lib/api";
import { useRefillHearts } from "@/lib/lessonApi";
import type { FailReason } from "@/lib/lessonStore";
import { useMe } from "@/lib/queries";

const REFILL_COST = 350; // mirrors backend settings.refill_cost_gems

const COPY: Record<FailReason, { pose: Pose; title: string; body: string }> = {
  hearts: { pose: "sad", title: "You ran out of hearts!", body: "Hearts come back every 4 hours, or you can refill them with gems." },
  legendary: { pose: "determined", title: "So close!", body: "One mistake ends a Legendary challenge. Catch your breath and go again!" },
  time: { pose: "sad", title: "Time's up!", body: "Legendary challenges are timed. Try to be a bit quicker next time." },
};

const waitLabel = (sec: number) => (sec >= 3600 ? `${Math.floor(sec / 3600)}h ${Math.ceil((sec % 3600) / 60)}m` : `${Math.ceil(sec / 60)} min`);

interface Props { reason: FailReason | null; onRetry: () => void; onExit: () => void }

export function FailedScreen({ reason, onRetry, onExit }: Props) {
  const me = useMe().data;
  const refill = useRefillHearts();
  const copy = COPY[reason ?? "hearts"];
  const outOfHearts = (reason ?? "hearts") === "hearts";
  const gems = me?.stats.gems ?? 0;
  const wait = me?.stats.hearts.next_heart_in_seconds;

  const doRefill = () =>
    refill.mutate(undefined, {
      onSuccess: onRetry,
      onError: (e) => { if (e instanceof ApiError && e.code === "hearts_full") onRetry(); },
    });

  return (
    <div className="flex min-h-[100dvh] flex-col bg-surface">
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-5 px-4 text-center">
        <Mascot pose={copy.pose} size={160} className="animate-pop" />
        <h1 className="text-3xl font-extrabold">{copy.title}</h1>
        <p className="font-bold text-ink-soft">{copy.body}</p>
        {outOfHearts && wait != null && (
          <p className="font-extrabold text-cardinal">❤️ Next heart in {waitLabel(wait)}</p>
        )}
        {refill.isError && !(refill.error instanceof ApiError && refill.error.code === "hearts_full") && (
          <p role="alert" className="font-bold text-cardinal">
            {refill.error instanceof ApiError ? refill.error.message : "Something went wrong"}
          </p>
        )}
      </main>
      <footer className="border-t-2 border-line px-4 py-4 sm:py-6">
        <div className="mx-auto flex max-w-md flex-col gap-3">
          {outOfHearts ? (
            <Button3D full variant="secondary" disabled={gems < REFILL_COST || refill.isPending} onClick={doRefill}>
              {gems < REFILL_COST ? `Need ${REFILL_COST} 💎 to refill` : `Refill hearts · ${REFILL_COST} 💎`}
            </Button3D>
          ) : (
            <Button3D full onClick={onRetry}>Try again</Button3D>
          )}
          <Button3D full variant="outline" onClick={onExit}>{outOfHearts ? "No thanks" : "Back to path"}</Button3D>
        </div>
      </footer>
    </div>
  );
}