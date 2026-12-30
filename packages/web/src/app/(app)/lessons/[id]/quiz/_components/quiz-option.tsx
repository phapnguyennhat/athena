import type { CheckResult } from '@/api/learning';

const LETTERS = ['A', 'B', 'C', 'D'];

export function QuizOption({
  index,
  text,
  picked,
  checked,
  onPick,
}: {
  index: number;
  text: string;
  picked: boolean;
  checked: CheckResult | null;
  onPick: () => void;
}) {
  const isAnswer = checked?.answer === index;
  const wrongPick = !!checked && picked && !checked.correct;
  const look = isAnswer
    ? 'border-good bg-good-soft'
    : wrongPick
      ? 'border-tint-ink bg-bad-soft'
      : picked && !checked
        ? 'border-tint bg-card'
        : 'bg-card';
  return (
    <label
      className={`has-focus-visible:ring-ring flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-b-4 px-3.5 py-3 has-focus-visible:ring-2 has-disabled:cursor-default ${look}`}>
      <input type="radio" name="answer" className="sr-only" checked={picked} onChange={onPick} />
      <span className={`flex size-7 shrink-0 items-center justify-center rounded-lg font-extrabold ${picked && !checked ? 'bg-tint text-on-tint' : 'bg-muted'}`}>
        {LETTERS[index]}
      </span>
      <span className="flex-1">{text}</span>
      {isAnswer ? (
        <span className="text-good text-sm font-extrabold">Đúng</span>
      ) : wrongPick ? (
        <span className="text-tint-ink text-sm font-extrabold">Sai</span>
      ) : null}
    </label>
  );
}
