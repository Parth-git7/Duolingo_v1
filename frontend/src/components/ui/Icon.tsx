import { cn } from "@/lib/cn";

export type IconName =
  | "heart" | "heart-empty" | "heart-broken" | "gem" | "flame" | "flame-off" | "xp-bolt"
  | "crown" | "crown-off" | "lock" | "check" | "star" | "trophy" | "chest" | "target"
  | "book" | "goal-check" | "goal-bolt" | "home" | "profile" | "settings-gear" | "shop" | "spain";

export function Icon({ name, size = 24, className }: { name: IconName; size?: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/icons/${name}.svg`} alt="" width={size} height={size} draggable={false} className={cn("inline-block shrink-0 select-none", className)} />
  );
}