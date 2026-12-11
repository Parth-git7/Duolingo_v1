import { Button3D } from "@/components/ui/Button3D";

export function PathSkeleton() {
  return (
    <div className="mt-6 space-y-10">
      <div className="h-20 animate-pulse rounded-duo bg-surface-2" />
      {[0, 56, 0].map((x, i) => (
        <div key={i} className="mx-auto h-[88px] w-[88px] animate-pulse rounded-full bg-surface-2" style={{ transform: `translateX(${x}px)` }} />
      ))}
    </div>
  );
}

export function PathError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 py-24 text-center">
      <div className="text-6xl">😵</div>
      <p className="font-bold text-ink-soft">Couldn&apos;t load your path. Is the API running?</p>
      <Button3D onClick={onRetry}>Try again</Button3D>
    </div>
  );
}