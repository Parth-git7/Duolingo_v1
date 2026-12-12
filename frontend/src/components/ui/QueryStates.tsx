import { Button3D } from "./Button3D";

export function PageSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="mt-6 space-y-3" aria-busy>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-16 animate-pulse rounded-duo bg-surface-2" />
      ))}
    </div>
  );
}

export function PageError({ onRetry, message = "Couldn't load this page. Is the API running?" }: { onRetry: () => void; message?: string }) {
  return (
    <div className="flex flex-col items-center gap-4 py-24 text-center">
      <div className="text-6xl">😵</div>
      <p className="font-bold text-ink-soft">{message}</p>
      <Button3D onClick={onRetry}>Try again</Button3D>
    </div>
  );
}