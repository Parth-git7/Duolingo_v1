"use client";

import { useQuery } from "@tanstack/react-query";
import { Button3D } from "@/components/ui/Button3D";
import { api } from "@/lib/api";

export default function LearnPage() {
  const health = useQuery({ queryKey: ["health"], queryFn: () => api<{ status: string }>("/health") });

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-6 p-6">
      <h1 className="text-3xl font-extrabold text-feather">duolingo clone</h1>
      <p className="text-ink-soft">
        API:{" "}
        <span className="font-bold">
          {health.isPending ? "checking…" : health.isError ? "offline" : health.data.status}
        </span>
      </p>
      <div className="flex w-full flex-col gap-3">
        <Button3D full>Continue</Button3D>
        <Button3D full variant="secondary">Start</Button3D>
        <Button3D full variant="danger">Quit</Button3D>
        <Button3D full variant="outline">Practice</Button3D>
        <Button3D full disabled>Check</Button3D>
      </div>
    </main>
  );
}
