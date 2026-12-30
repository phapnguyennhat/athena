import type { Quiz } from '@/api/learning';
import { Owl } from '@/components/owl/owl';
import type { Mood } from '@/components/owl/owl-clips';
import { PageTitle } from '@/components/page-title';
import { ProgressBar } from '@/components/progress-bar';
import { Button } from '@/components/ui/button';

import type { useQuiz } from '../_hooks/use-quiz';
import { AnswerFeedback } from './answer-feedback';
import { QuizOption } from './quiz-option';

export function QuizQuestion({ session, quiz }: { session: ReturnType<typeof useQuiz>; quiz: Quiz }) {
  const { index, picked, checked, busy } = session;
  const question = quiz.questions[index];
  const last = index === quiz.questions.length - 1;
  const mood: Mood = checked ? (checked.correct ? 'cheer' : 'oops') : 'teach';

  return (
    <>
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
        {question.options.map((o, oi) => (
          <QuizOption key={oi} index={oi} text={o} picked={picked === oi} checked={checked} onPick={() => session.pick(oi)} />
        ))}
      </fieldset>
      <AnswerFeedback checked={checked} />
      {!checked ? (
        <Button size="xl" className="w-full" disabled={picked === undefined || busy} onClick={session.check}>
          Trả lời
        </Button>
      ) : (
        <Button size="xl" className="w-full" disabled={busy} onClick={last ? session.finish : session.next}>
          {last ? 'Xem kết quả' : 'Câu tiếp theo'}
        </Button>
      )}
    </>
  );
}
