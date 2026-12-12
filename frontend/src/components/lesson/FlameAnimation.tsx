import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

const SPARKS = [
  { left: "20%", delay: "0s" },
  { left: "48%", delay: "0.5s" },
  { left: "76%", delay: "1s" },
  { left: "34%", delay: "1.3s" },
];

/** Big animated streak flame: wobbles, glows, and throws off sparks. */
export function FlameAnimation({ size = 160, className }: { size?: number; className?: string }) {
  return (
    <div className={cn("relative flex items-end justify-center", className)} style={{ width: size, height: size }} aria-hidden>
      {SPARKS.map((s, i) => (
        <span
          key={i}
          className="absolute bottom-1/3 h-2 w-2 animate-spark rounded-full bg-bee"
          style={{ left: s.left, animationDelay: s.delay }}
        />
      ))}
      <div className="origin-bottom animate-flicker">
        <div className="animate-flame-glow rounded-full">
          <Icon name="flame" size={Math.round(size * 0.85)} />
        </div>
      </div>
    </div>
  );
}