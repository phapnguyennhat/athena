'use client';

import { useParams } from 'next/navigation';

import { BackLink } from '@/components/back-link';

import { QuizPending } from './_components/quiz-pending';
import { QuizQuestion } from './_components/quiz-question';
import { QuizResult } from './_components/quiz-result';
import { useQuiz } from './_hooks/use-quiz';

export default function QuizPage() {
  const { id } = useParams<{ id: string }>();
  const session = useQuiz(id);

  return (
    <>
      <BackLink href={`/lessons/${id}`}>Về bài học</BackLink>
      {!session.quiz ? (
        <QuizPending job={session.job} failed={!!session.error} onReload={session.reload} onGenerate={session.generate} />
      ) : session.result ? (
        <QuizResult lessonId={id} result={session.result} completed={session.completed} onRetry={session.retry} />
      ) : (
        <QuizQuestion session={session} quiz={session.quiz} />
      )}
    </>
  );
}
