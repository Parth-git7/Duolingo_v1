import { Mascot } from "@/components/ui/Mascot";

export default function Loading() {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-surface text-center">
      <Mascot pose="thinking" size={120} className="animate-pulse" />
      <p className="font-bold text-ink-soft">Getting your lesson ready…</p>
    </div>
  );
}