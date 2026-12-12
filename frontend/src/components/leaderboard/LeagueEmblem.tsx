import { cn } from "@/lib/cn";

interface Props { name: string; size?: number; active?: boolean; className?: string }

export function LeagueEmblem({ name, size = 64, active = true, className }: Props) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/leagues/${name.toLowerCase()}.svg`}
      alt={`${name} league`}
      width={size}
      height={size}
      draggable={false}
      className={cn("shrink-0 transition", !active && "opacity-40 grayscale", className)}
    />
  );
}