import { Mascot, type Pose } from "@/components/ui/Mascot";

export function SpeechBubble({ children, pose = "happy" }: { children: React.ReactNode; pose?: Pose }) {
  return (
    <div className="flex items-end gap-3 sm:gap-4">
      <Mascot pose={pose} size={96} className="hidden shrink-0 sm:block" />
      <div className="relative flex items-center gap-3 rounded-duo border-2 border-line bg-surface px-4 py-3">
        <span aria-hidden className="absolute -left-[9px] bottom-6 hidden h-4 w-4 rotate-45 border-b-2 border-l-2 border-line bg-surface sm:block" />
        {children}
      </div>
    </div>
  );
}