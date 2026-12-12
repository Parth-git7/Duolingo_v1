"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { BottomBar } from "@/components/lesson/BottomBar";
import { CompleteScreen } from "@/components/lesson/CompleteScreen";
import { ExerciseView } from "@/components/lesson/exercises";
import { FailedScreen } from "@/components/lesson/FailedScreen";
import { LessonHeader } from "@/components/lesson/LessonHeader";
import { QuitModal } from "@/components/lesson/QuitModal";
import { Button3D } from "@/components/ui/Button3D";
import { Mascot, type Pose } from "@/components/ui/Mascot";
import { ApiError } from "@/lib/api";
import { startLesson, useCompleteAttempt, useFailAttempt, useSubmitAnswer } from "@/lib/lessonApi";
import { selectCurrent, useLessonStore } from "@/lib/lessonStore";
import { useMe } from "@/lib/queries";
import type { AnswerValue } from "@/lib/types";
import { useThemeSync } from "@/lib/useThemeSync";
import { playSfx, preloadSfx, setSoundEnabled } from "@/lib/sound";



function Splash({ pose, title, children }: { pose: Pose; title?: string; children?: React.ReactNode }) {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-surface px-4 text-center">
      <Mascot pose={pose} size={120} className="animate-pulse" />
      {title && <p className="font-bold text-ink-soft">{title}</p>}
      {children}
    </div>
  );
}

export default function LessonPage() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  useThemeSync();

  const me = useMe().data;
  useEffect(() => setSoundEnabled(me?.sound_on ?? true), [me?.sound_on]);

  // ----- store -----
  const phase = useLessonStore((s) => s.phase);
  const feedback = useLessonStore((s) => s.feedback);
  const failReason = useLessonStore((s) => s.failReason);
  const step = useLessonStore((s) => s.step);
  const lesson = useLessonStore((s) => s.lesson);
  const attemptId = useLessonStore((s) => s.attemptId);
  const current = useLessonStore(selectCurrent);
  const ready = attemptId != null && lesson?.id === Number(lessonId);

  // ----- start (guarded so React strict mode doesn't create two attempts) -----
  const [run, setRun] = useState(0);
  const [startError, setStartError] = useState<string | null>(null);
  const startedKey = useRef<string | null>(null);
  const completeFired = useRef(false);

  useEffect(() => {
    const key = `${lessonId}:${run}`;
    if (startedKey.current === key) return;
    startedKey.current = key;
    completeFired.current = false;
    useLessonStore.getState().reset();
    setStartError(null);

    startLesson(Number(lessonId))
      .then((out) => useLessonStore.getState().init(out))
      .catch((e) => {
        if (e instanceof ApiError && e.code === "out_of_hearts") return useLessonStore.getState().fail("hearts");
        if (e instanceof ApiError && (e.code === "skill_locked" || e.code === "lesson_locked")) return router.replace("/learn");
        setStartError(e instanceof Error ? e.message : "Something went wrong");
      });
  }, [lessonId, run, router]);

  // clean the store on leave so the next lesson never flashes stale state
  useEffect(() => () => useLessonStore.getState().reset(), []);

  // ----- answering -----
  const [answer, setAnswer] = useState<AnswerValue | null>(null);
  const [quitOpen, setQuitOpen] = useState(false);
  const { mutate: submitMutate, isPending: submitting, isError: submitFailed } = useSubmitAnswer();
  const { mutate: completeMutate, data: completeData, isError: completeFailed } = useCompleteAttempt();
  const { mutate: failMutate } = useFailAttempt();

  const onCheck = () => {
    if (!current || answer == null || quitOpen) return;
    submitMutate({ exerciseId: current.id, answer });
  };
  const onContinue = () => {
    if (quitOpen) return;
    setAnswer(null); // reset synchronously so the next exercise never starts with a stale answer
    useLessonStore.getState().advance();
  };

  // ----- side effects driven by phase -----
  useEffect(() => {
    if (!feedback) return;
    playSfx(feedback.correct ? "correct" : "wrong");
    if (feedback.correct) return;
    const t = setTimeout(() => playSfx("heart-lost"), 350);
    return () => clearTimeout(t);
  }, [feedback]);

  useEffect(() => {
    if (phase === "finished" && !completeFired.current) {
      completeFired.current = true;
      completeMutate();
    }
    if (phase === "failed") {
      playSfx("failed");
      qc.invalidateQueries({ queryKey: ["me"] });
    }
  }, [phase, completeMutate, qc]);

  useEffect(() => { void preloadSfx(); }, []);

  // ----- quit / time up -----
  const closeAttempt = useCallback(() => {
    const id = useLessonStore.getState().attemptId;
    if (id != null) failMutate(id);
  }, [failMutate]);

  const onTimeUp = useCallback(() => {
    const { phase: p } = useLessonStore.getState();
    if (p !== "answering" && p !== "feedback") return;
    useLessonStore.getState().fail("time");
    closeAttempt();
  }, [closeAttempt]);

  const confirmQuit = () => {
    closeAttempt();
    router.push("/learn");
  };

  // ----- render -----
  if (phase === "failed") {
    return <FailedScreen reason={failReason} onRetry={() => setRun((r) => r + 1)} onExit={() => router.push("/learn")} />;
  }
  if (startError) {
    return (
      <Splash pose="sad" title={startError}>
        <Button3D onClick={() => setRun((r) => r + 1)}>Try again</Button3D>
        <Button3D variant="outline" onClick={() => router.push("/learn")}>Back to path</Button3D>
      </Splash>
    );
  }
  if (!ready) return <Splash pose="thinking" title="Getting your lesson ready…" />;

  if (phase === "finished") {
    if (completeData) {
      return <CompleteScreen data={completeData} legendary={lesson?.type === "legendary"} onContinue={() => router.push("/learn")} />;
    }
    if (completeFailed) {
      return (
        <Splash pose="sad" title="Couldn't save your progress.">
          <Button3D onClick={() => completeMutate()}>Try again</Button3D>
        </Splash>
      );
    }
    return <Splash pose="happy" title="Saving your progress…" />;
  }

  return (
    <div className="flex min-h-[100dvh] flex-col bg-surface">
      <LessonHeader onQuit={() => setQuitOpen(true)} onTimeUp={onTimeUp} />
      <main className="flex flex-1 flex-col overflow-y-auto px-4">
        {current && (
          <ExerciseView
            key={`${current.id}-${step}`}
            exercise={current}
            locked={phase === "feedback"}
            verdict={feedback?.correct ?? null}
            onChange={setAnswer}
          />
        )}
      </main>
      {submitFailed && (
        <p role="alert" className="bg-wrong-bg px-4 py-2 text-center text-sm font-bold text-wrong">
          Couldn&apos;t reach the server. Please try again.
        </p>
      )}
      <BottomBar
        feedback={feedback}
        canCheck={answer != null}
        submitting={submitting}
        onCheck={onCheck}
        onContinue={onContinue}
        praiseSeed={step}
        exerciseId={current?.id ?? null}
      />
      <QuitModal open={quitOpen} onKeep={() => setQuitOpen(false)} onQuit={confirmQuit} />
    </div>
  );
}