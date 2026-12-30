import { Progress } from '@/components/ui/progress';

export function ProgressBar({ done, total }: { done: number; total: number }) {
  return <Progress value={total ? (done / total) * 100 : 0} aria-label={`${done} trên ${total} bài`} />;
}
