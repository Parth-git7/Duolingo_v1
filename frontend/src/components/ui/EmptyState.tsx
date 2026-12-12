import { Mascot, type Pose } from "./Mascot";
import { cn } from "@/lib/cn";

interface Props {
  pose?: Pose;
  title: string;
  body?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ pose = "sleepy", title, body, action, className }: Props) {
  return (
    <div className={cn("flex flex-col items-center gap-3 px-4 py-16 text-center", className)}>
      <Mascot pose={pose} size={120} className="animate-pop" />
      <h2 className="text-xl font-extrabold">{title}</h2>
      {body && <p className="max-w-xs font-bold text-ink-soft">{body}</p>}
      {action}
    </div>
  );
}