import { Button3D } from "@/components/ui/Button3D";
import { EmptyState } from "@/components/ui/EmptyState";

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
    <EmptyState
      pose="sad"
      title="Couldn't load your path"
      body="Check that the API is running, then try again."
      action={<Button3D onClick={onRetry}>Try again</Button3D>}
    />
  );
}