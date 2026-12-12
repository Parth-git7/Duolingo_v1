"use client";

import { useEffect } from "react";
import { Button3D } from "@/components/ui/Button3D";
import { Mascot } from "@/components/ui/Mascot";

export default function RootError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-surface px-4 text-center">
      <Mascot pose="sad" size={140} />
      <h1 className="text-2xl font-extrabold">Something went wrong</h1>
      <p className="max-w-xs font-bold text-ink-soft">Don't worry, your progress is saved.</p>
      <Button3D onClick={reset}>Try again</Button3D>
      <a href="/learn" className="text-sm font-extrabold uppercase tracking-wider text-macaw">Back to path</a>
    </div>
  );
}