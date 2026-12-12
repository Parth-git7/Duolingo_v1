// Token.tsx  (word-bank chip, also used by fill-in-the-blank)
import { cn } from "@/lib/cn";

interface Props { children: React.ReactNode; onClick: () => void; ghost?: boolean; disabled?: boolean }

export function Token({ children, onClick, ghost, disabled }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-hidden={ghost}
      tabIndex={ghost ? -1 : 0}
      className={cn(
        "rounded-duo border-2 border-b-4 px-4 py-2 text-lg font-bold transition-transform",
        ghost
          ? "pointer-events-none border-transparent bg-surface-2 text-transparent"
          : "border-line bg-surface hover:bg-surface-2 active:translate-y-[2px] active:border-b-2 disabled:cursor-default",
      )}
    >
      {children}
    </button>
  );
}