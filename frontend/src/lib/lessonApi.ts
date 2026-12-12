import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, ApiError } from "./api";
import { useLessonStore } from "./lessonStore";
import type { AnswerOut, AnswerValue, CompleteOut, RefillOut, StartOut, ExplainOut } from "./types";

export const startLesson = (lessonId: number) =>
  api<StartOut>(`/lessons/${lessonId}/start`, { method: "POST" });

/** Submit one answer; the store reacts to the server verdict. */
export function useSubmitAnswer() {
  return useMutation({
    mutationFn: ({ exerciseId, answer }: { exerciseId: number; answer: AnswerValue }) => {
      const attemptId = useLessonStore.getState().attemptId!;
      return api<AnswerOut>(`/attempts/${attemptId}/answer`, {
        method: "POST",
        body: JSON.stringify({ exercise_id: exerciseId, answer }),
      });
    },
    onSuccess: (out) => useLessonStore.getState().recordAnswer(out),
    onError: (e) => {
      // Legendary timer expired server-side.
      if (e instanceof ApiError && e.code === "time_up") useLessonStore.getState().fail("time");
    },
  });
}

export function useCompleteAttempt() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api<CompleteOut>(`/attempts/${useLessonStore.getState().attemptId}/complete`, { method: "POST" }),
    onSuccess: () => {
        qc.invalidateQueries({ queryKey: ["me"] });
        qc.invalidateQueries({ queryKey: ["path"] });
        qc.invalidateQueries({ queryKey: ["leaderboard"] });
        qc.invalidateQueries({ queryKey: ["achievements"] });
     },
  });
}

/** Quit / out of hearts. Idempotent on the server. */
export function useFailAttempt() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (attemptId: number) => api(`/attempts/${attemptId}/fail`, { method: "POST" }),
    onSettled: () => qc.invalidateQueries({ queryKey: ["me"] }),
  });
}

export function useRefillHearts() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api<RefillOut>("/hearts/refill", { method: "POST" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["me"] }),
  });
}

export function useExplainMistake() {
  return useMutation({
    mutationFn: (exerciseId: number) =>
      api<ExplainOut>(`/attempts/${useLessonStore.getState().attemptId}/explain`, {
        method: "POST",
        body: JSON.stringify({ exercise_id: exerciseId }),
      }),
  });
}