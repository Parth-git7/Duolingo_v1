import { cn } from "@/lib/cn";

interface Props { value: number; color?: string; className?: string }

export function ProgressBar({ value, color = "bg-feather", className }: Props) {
  return (
    <div className={cn("h-4 w-full overflow-hidden rounded-full bg-line", className)}>
      <div
        className={cn("h-full rounded-full transition-[width] duration-500", color)}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
}