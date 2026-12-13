"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button3D } from "@/components/ui/Button3D";
import { api } from "@/lib/api";
import { toast } from "@/lib/toast";
import type { DevClock } from "@/lib/types";

interface Action { path: string; body?: unknown; message: string }

export function DevTools() {
  const qc = useQueryClient();
  const clock = useQuery({ queryKey: ["dev-clock"], queryFn: () => api<DevClock>("/dev/clock"), retry: false, staleTime: 0 });

  const run = useMutation({
    mutationFn: (a: Action) => api<DevClock>(a.path, { method: "POST", body: a.body ? JSON.stringify(a.body) : undefined }),
    onSuccess: (c, a) => {
      qc.setQueryData(["dev-clock"], c);
      qc.invalidateQueries({ predicate: (q) => q.queryKey[0] !== "dev-clock" }); // everything depends on the date
      toast.info(a.message);
    },
    onError: () => toast.error("Dev action failed"),
  });

  if (!clock.data) return null; // pending, or backend has dev endpoints disabled

  const go = (a: Action) => run.mutate(a);
  const small = "px-3 py-2 text-xs";

  return (
    <section className="mb-8">
      <h2 className="mb-1 text-xl font-extrabold">Developer tools</h2>
      <p className="mb-3 text-sm font-bold text-ink-soft">
        Move the app&apos;s clock forward to test streaks, heart regeneration and weekly leagues. Simulated date:{" "}
        <span className="text-ink">{clock.data.today}</span>
      </p>
      <div className="flex flex-wrap gap-2">
        <Button3D variant="outline" className={small} disabled={run.isPending} onClick={() => go({ path: "/dev/time-travel", body: { days: 1 }, message: "Moved forward 1 day" })}>+1 day</Button3D>
        <Button3D variant="outline" className={small} disabled={run.isPending} onClick={() => go({ path: "/dev/time-travel", body: { hours: 4 }, message: "Moved forward 4 hours" })}>+4 hours</Button3D>
        <Button3D variant="outline" className={small} disabled={run.isPending} onClick={() => go({ path: "/dev/reset-time", message: "Clock reset" })}>Reset clock</Button3D>
        <Button3D variant="outline" className={small} disabled={run.isPending} onClick={() => go({ path: "/dev/add-xp", body: { amount: 100 }, message: "Added 100 XP" })}>+100 XP</Button3D>
        <Button3D variant="outline" className={small} disabled={run.isPending} onClick={() => go({ path: "/dev/time-travel", body: { days: 7 }, message: "Moved forward 1 week" })}>+1 week</Button3D>
        <Button3D
          variant="danger"
          className={small}
          disabled={run.isPending}
          onClick={() => {
            if (window.confirm("Reset all progress and reseed the demo data?")) go({ path: "/dev/reset", message: "Demo data reset" });
          }}
        >
          Reset data
        </Button3D>
      </div>
    </section>
  );
}