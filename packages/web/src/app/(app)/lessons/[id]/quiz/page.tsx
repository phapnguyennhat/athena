'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { BackLink, Loading, PageTitle, ProgressBar, Retry } from '@/components/common';
import { Owl, type Mood } from '@/components/owl';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/lib/api';
import { describeError } from '@/lib/errors';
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
} from '@/lib/learning-api';
import type { JobView } from '@/lib/learning-paths-api';
import { useLoad } from '@/lib/use-load';
import { watchJob } from '@/lib/watch-job';

const LETTERS = ['A', 'B', 'C', 'D'];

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

export default function QuizPage() {
  const { id } = useParams<{ id: string }>();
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

  const back = <BackLink href={`/lessons/${id}`}>Về bài học</BackLink>;

  if (!quiz) {
    const generate = async () => {
      try {
        setData({ quiz: null, job: await generateQuiz(id) });
      } catch (e) {
        toast.error(describeError(e));
      }
    };
    return (
      <>
        {back}
        {job?.status === 'failed' ? (
          <div className="flex flex-col items-center gap-3 py-12 text-center">
            <p className="text-lg font-semibold">Chưa tạo được bài kiểm tra.</p>
            <p className="text-muted-foreground text-sm">{describeError(job.errorCode)}</p>
            <Button size="xl" onClick={generate}>
              Thử lại
            </Button>
          </div>
        ) : error ? (
          <Retry onClick={reload} />
        ) : (
          <>
            <p role="status" className="text-muted-foreground">
              Đang chuẩn bị bài kiểm tra…
            </p>
            <Loading />
          </>
        )}
      </>
    );
  }

  const question = quiz.questions[index];
  const picked = answers[index];
  const last = index === quiz.questions.length - 1;

  const check = async () => {
    setBusy(true);
    try {
      setChecked(await checkAnswer(quiz.id, index, picked));
    } catch (e) {
      toast.error(describeError(e));
    } finally {
      setBusy(false);
    }
  };

  const finish = async () => {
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

  if (result) {
    const passed = result.correct === result.total;
    return (
      <>
        {back}
        <div className="flex justify-center">
          <Owl mood={passed ? 'cheer' : 'encourage'} size={180} />
        </div>
        <div aria-live="polite" className="bg-tint text-on-tint flex flex-col items-center gap-1 rounded-3xl p-6 text-center">
          <p className="text-5xl font-black">
            {result.correct}/{result.total}
          </p>
          <p className="font-semibold">{passed ? 'Xuất sắc! Đúng tất cả.' : 'Cần đúng tất cả để hoàn thành bài. Làm lại nhé!'}</p>
          {completed ? <p className="font-bold">Đã hoàn thành bài! {completed}</p> : null}
          <p className="text-sm opacity-70">Chuỗi học: {result.streak.current} ngày</p>
        </div>
        <div className="flex gap-2">
          <Button size="xl" variant="outline" className="flex-1" onClick={retry}>
            Làm lại
          </Button>
          <Button asChild size="xl" className="flex-1">
            <Link href={`/lessons/${id}`}>Về bài học</Link>
          </Button>
        </div>
      </>
    );
  }

  const mood: Mood = checked ? (checked.correct ? 'cheer' : 'oops') : 'teach';

  return (
    <>
      {back}
      <PageTitle>
        Câu {index + 1}/{quiz.questions.length}
      </PageTitle>
      <ProgressBar done={index + 1} total={quiz.questions.length} />
      <div className="flex items-end gap-1">
        <Owl key={index} mood={mood} size={112} flip={mood === 'teach'} />
        <h2 id="question" className="bg-card mb-4 flex-1 rounded-2xl rounded-bl-md border-2 p-3.5 text-lg font-bold">
          {question.prompt}
        </h2>
      </div>
      {/* Native radios give arrow-key movement and the group semantics for free. */}
      <fieldset aria-labelledby="question" disabled={!!checked || busy} className="space-y-2.5">
        {question.options.map((o, oi) => {
          const mine = picked === oi;
          const isAnswer = checked?.answer === oi;
          const wrongPick = !!checked && mine && !checked.correct;
          const look = isAnswer
            ? 'border-good bg-good-soft'
            : wrongPick
              ? 'border-tint-ink bg-bad-soft'
              : mine && !checked
                ? 'border-tint bg-card'
                : 'bg-card';
          return (
            <label
              key={oi}
              className={`has-focus-visible:ring-ring flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-b-4 px-3.5 py-3 has-focus-visible:ring-2 has-disabled:cursor-default ${look}`}>
              <input
                type="radio"
                name="answer"
                className="sr-only"
                checked={mine}
                onChange={() => setAnswers((a) => Object.assign([...a], { [index]: oi }))}
              />
              <span className={`flex size-7 shrink-0 items-center justify-center rounded-lg font-extrabold ${mine && !checked ? 'bg-tint text-on-tint' : 'bg-muted'}`}>
                {LETTERS[oi]}
              </span>
              <span className="flex-1">{o}</span>
              {isAnswer ? (
                <span className="text-good text-sm font-extrabold">Đúng</span>
              ) : wrongPick ? (
                <span className="text-tint-ink text-sm font-extrabold">Sai</span>
              ) : null}
            </label>
          );
        })}
      </fieldset>
      <div aria-live="polite">
        {checked ? (
          <div className={`rounded-3xl p-4 ${checked.correct ? 'bg-good-soft' : 'bg-bad-soft'}`}>
            <p className={`text-xl font-black ${checked.correct ? 'text-good' : 'text-tint-ink'}`}>
              {checked.correct ? 'Chính xác!' : 'Chưa đúng rồi'}
            </p>
            <p>{checked.explanation}</p>
          </div>
        ) : null}
      </div>
      {!checked ? (
        <Button size="xl" className="w-full" disabled={picked === undefined || busy} onClick={check}>
          Trả lời
        </Button>
      ) : (
        <Button
          size="xl"
          className="w-full"
          disabled={busy}
          onClick={
            last
              ? finish
              : () => {
                  setChecked(null);
                  setIndex(index + 1);
                }
          }>
          {last ? 'Xem kết quả' : 'Câu tiếp theo'}
        </Button>
      )}
    </>
  );
}
