import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { ApiError } from '@/api/client';
import {
  checkAnswer,
  completeLesson,
  generateQuiz,
  getLesson,
  getQuiz,
  submitAttempt,
  type AttemptResult,
  type CheckResult,
  type Quiz,
} from '@/api/learning';
import type { JobView } from '@/api/learning-paths';
import { useLoad } from '@/hooks/use-load';
import { describeError } from '@/lib/errors';
import { watchJob } from '@/lib/watch-job';

/** A lesson without a quiz gets one generated on first visit: the page then waits for that job. */
async function loadQuiz(lessonId: string): Promise<{ quiz: Quiz | null; job: JobView | null }> {
  try {
    return { quiz: await getQuiz(lessonId), job: null };
  } catch (e) {
    if (!(e instanceof ApiError && e.code === 'QUIZ_NOT_FOUND')) throw e;
    // A failed generation waits for "Thử lại" instead of re-running (and costing) on every visit.
    const { quizJob } = await getLesson(lessonId);
    if (quizJob?.status === 'failed' || quizJob?.status === 'queued' || quizJob?.status === 'running') return { quiz: null, job: quizJob };
    return { quiz: null, job: await generateQuiz(lessonId) };
  }
}

export function useQuiz(id: string) {
  const { data, setData, error, reload } = useLoad(() => loadQuiz(id), id);
  const quiz = data?.quiz ?? null;
  // One question at a time. A checked answer is locked: the first pick is what gets submitted.
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [checked, setChecked] = useState<CheckResult | null>(null);
  const [result, setResult] = useState<AttemptResult | null>(null);
  /** Set once a perfect score has completed the lesson. */
  const [completed, setCompleted] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const job = data?.job ?? null;
  const pending = job && (job.status === 'queued' || job.status === 'running') ? job.id : null;

  useEffect(() => {
    if (!pending) return;
    return watchJob(pending, async (j) => {
      if (j.status === 'failed') {
        setData((d) => (d?.job ? { ...d, job: { ...d.job, status: 'failed', errorCode: j.errorCode } } : d));
        toast.error(describeError(j.errorCode));
        return;
      }
      try {
        setData({ quiz: await getQuiz(id), job: null });
      } catch (e) {
        toast.error(describeError(e));
      }
    });
  }, [pending, id, setData]);

  const generate = async () => {
    try {
      setData({ quiz: null, job: await generateQuiz(id) });
    } catch (e) {
      toast.error(describeError(e));
    }
  };

  const check = async () => {
    if (!quiz) return;
    setBusy(true);
    try {
      setChecked(await checkAnswer(quiz.id, index, answers[index]));
    } catch (e) {
      toast.error(describeError(e));
    } finally {
      setBusy(false);
    }
  };

  const finish = async () => {
    if (!quiz) return;
    setBusy(true);
    try {
      const r = await submitAttempt(quiz.id, answers);
      let streak = r.streak;
      if (r.correct === r.total) {
        // shortcut: the client completes the lesson, the API doesn't enforce the pass; move into submit if it must.
        try {
          const done = await completeLesson(id);
          streak = done.streak;
          setCompleted(`${done.pathProgress.done}/${done.pathProgress.total} bài`);
        } catch (e) {
          // A draft path has no progress to record.
          if (!(e instanceof ApiError && e.code === 'PATH_NOT_STARTED')) toast.error(describeError(e));
        }
      }
      setResult({ ...r, streak });
    } catch (e) {
      toast.error(describeError(e));
    } finally {
      setBusy(false);
    }
  };

  const retry = () => {
    setIndex(0);
    setAnswers([]);
    setChecked(null);
    setResult(null);
    setCompleted(null);
    reload();
  };

  const next = () => {
    setChecked(null);
    setIndex(index + 1);
  };
  const pick = (answer: number) => setAnswers((a) => Object.assign([...a], { [index]: answer }));

  return {
    quiz,
    job,
    error,
    reload,
    generate,
    index,
    picked: answers[index],
    checked,
    result,
    completed,
    busy,
    pick,
    check,
    next,
    finish,
    retry,
  };
}
