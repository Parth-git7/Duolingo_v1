"use client";

import { Icon } from "@/components/ui/Icon";
import { Mascot } from "@/components/ui/Mascot";
import { ApiError } from "@/lib/api";
import { useExplainMistake } from "@/lib/lessonApi";

export function ExplainMistake({ exerciseId }: { exerciseId: number }) {
  const explain = useExplainMistake();

  if (explain.data) {
    return (
      <div className="mt-4 flex animate-rise items-start gap-3 rounded-duo bg-surface p-4 text-ink">
        <Mascot pose="thinking" size={48} className="shrink-0" />
        <p className="text-base font-bold leading-snug">{explain.data.explanation}</p>
      </div>
    );
  }

  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={() => explain.mutate(exerciseId)}
        disabled={explain.isPending}
        className="inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-wrong hover:underline disabled:opacity-60"
      >
        <Icon name="star" size={18} />
        {explain.isPending ? "Thinking…" : "Explain my mistake"}
      </button>
      {explain.isError && (
        <p role="alert" className="mt-1 text-sm font-bold text-wrong">
          {explain.error instanceof ApiError ? explain.error.message : "Something went wrong."}
        </p>
      )}
    </div>
  );
}