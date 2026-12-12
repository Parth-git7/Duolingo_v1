"use client";

import { cn } from "@/lib/cn";
import { useToastStore, type ToastTone } from "@/lib/toast";

const TONE: Record<ToastTone, { box: string; icon: string }> = {
  success: { box: "border-feather-dark bg-feather", icon: "✓" },
  error: { box: "border-cardinal-dark bg-cardinal", icon: "✕" },
  info: { box: "border-macaw-dark bg-macaw", icon: "i" },
};

export function ToastHost() {
  const items = useToastStore((s) => s.items);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-4 z-[60] flex flex-col items-center gap-2 px-4">
      {items.map((t) => (
        <div
          key={t.id}
          role="status"
          className={cn("pointer-events-auto flex animate-pop items-center gap-3 rounded-duo border-2 border-b-4 px-4 py-3 font-extrabold text-white shadow-lg", TONE[t.tone].box)}
        >
          <span aria-hidden className="flex h-6 w-6 items-center justify-center rounded-full bg-white/25 text-sm">{TONE[t.tone].icon}</span>
          {t.message}
        </div>
      ))}
    </div>
  );
}