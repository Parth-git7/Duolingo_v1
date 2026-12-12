import { create } from "zustand";
import type { AnswerOut, Exercise, Hearts, LessonBrief, StartOut } from "./types";

export type Phase = "answering" | "feedback" | "finished" | "failed";
export type FailReason = "hearts" | "legendary" | "time";

interface Feedback { correct: boolean; correctAnswer: string; lessonFailed: boolean }

interface LessonState {
  attemptId: number | null;
  lesson: LessonBrief | null;
  hearts: Hearts | null;
  timeLimit: number | null;
  startedAt: number;            // client ms, for the countdown display only
  queue: Exercise[];            // queue[0] is the current exercise
  total: number;                // distinct exercises (progress denominator)
  solved: number;               // exercises answered correctly (progress numerator)
  mistakes: number;
  phase: Phase;
  feedback: Feedback | null;
  failReason: FailReason | null;
  step: number;
  

  init: (s: StartOut) => void;
  recordAnswer: (out: AnswerOut) => void;
  advance: () => void;
  fail: (reason: FailReason) => void;
  reset: () => void;
}

const empty = {
  attemptId: null, lesson: null, hearts: null, timeLimit: null, startedAt: 0,
  queue: [], total: 0, solved: 0, mistakes: 0, phase: "answering" as Phase,
  feedback: null, failReason: null, step: 0,
};

export const useLessonStore = create<LessonState>((set, get) => ({
  ...empty,

  init: (s) =>
    set({
      ...empty,
      attemptId: s.attempt_id,
      lesson: s.lesson,
      hearts: s.hearts,
      timeLimit: s.time_limit_seconds,
      startedAt: Date.now(),
      queue: [...s.exercises].sort((a, b) => a.position - b.position),
      total: s.exercises.length,
    }),

  recordAnswer: (out) =>
    set((st) => ({
      hearts: out.hearts,                       // server is the source of truth
      mistakes: st.mistakes + (out.correct ? 0 : 1),
      phase: "feedback",
      feedback: { correct: out.correct, correctAnswer: out.correct_answer, lessonFailed: out.lesson_failed },
    })),

  advance: () => {
    const st = get();
    if (st.phase !== "feedback" || !st.feedback) return;
    const step = st.step + 1;

    if (st.feedback.lessonFailed) {
        const reason: FailReason = st.lesson?.type === "legendary" && (st.hearts?.hearts ?? 0) > 0 ? "legendary" : "hearts";
        return set({ phase: "failed", failReason: reason, feedback: null, step });
    }
    const [head, ...rest] = st.queue;
    if (st.feedback.correct) {
        set({ queue: rest, solved: st.solved + 1, feedback: null, phase: rest.length ? "answering" : "finished", step });
    } else {
        set({ queue: [...rest, head], feedback: null, phase: "answering", step });
    }
},

  fail: (reason) => set({ phase: "failed", failReason: reason, feedback: null }),
  reset: () => set({ ...empty }),
}));

export const selectCurrent = (s: LessonState) => s.queue[0] ?? null;
export const selectProgress = (s: LessonState) => (s.total ? (100 * s.solved) / s.total : 0);