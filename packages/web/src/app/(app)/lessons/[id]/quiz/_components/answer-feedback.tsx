import type { CheckResult } from '@/api/learning';

/** The live region stays mounted, so the verdict is announced when it arrives. */
export function AnswerFeedback({ checked }: { checked: CheckResult | null }) {
  return (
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
  );
}
