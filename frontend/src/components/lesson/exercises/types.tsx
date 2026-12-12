import type { AnswerValue, Exercise } from "@/lib/types";

export type ExerciseOf<T extends Exercise["type"]> = Extract<Exercise, { type: T }>;

export interface ExerciseProps<T extends Exercise["type"]> {
  exercise: ExerciseOf<T>;
  /** True while the feedback bar is showing: inputs must not change. */
  locked: boolean;
  /** null until checked, then the server's verdict. */
  verdict: boolean | null;
  /** Report the current answer, or null while it is incomplete. */
  onChange: (answer: AnswerValue | null) => void;
}

/** Card/chip colours shared by multiple choice and fill-in-the-blank. */
export function choiceTone(selected: boolean, verdict: boolean | null) {
  if (!selected) return "border-line bg-surface hover:bg-surface-2";
  if (verdict === true) return "border-feather bg-correct-bg text-correct";
  if (verdict === false) return "border-cardinal bg-wrong-bg text-wrong";
  return "border-macaw bg-macaw/10 text-macaw";
}