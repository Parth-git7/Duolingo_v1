import { cn } from "@/lib/cn";

interface Props { checked: boolean; onChange: (next: boolean) => void; label: string }

export function Toggle({ checked, onChange, label }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-8 w-14 shrink-0 rounded-full border-2 transition-colors",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-macaw",
        checked ? "border-macaw-dark bg-macaw" : "border-line bg-surface-2",
      )}
    >
      <span className={cn("absolute left-0 top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform", checked ? "translate-x-[26px]" : "translate-x-0.5")} />
    </button>
  );
}