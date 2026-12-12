import { useEffect, useState } from "react";

/** Seconds left for a timed lesson (display only; the server enforces the limit). */
export function useCountdown(startedAt: number, limit: number | null): number | null {
  const [left, setLeft] = useState<number | null>(limit);
  useEffect(() => {
    if (limit == null) return;
    const tick = () => setLeft(Math.max(0, Math.ceil(limit - (Date.now() - startedAt) / 1000)));
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [startedAt, limit]);
  return left;
}