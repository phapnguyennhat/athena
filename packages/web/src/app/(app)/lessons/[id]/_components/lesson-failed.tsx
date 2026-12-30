import { Button } from '@/components/ui/button';
import { describeError } from '@/lib/errors';

export function LessonFailed({ errorCode, onRetry }: { errorCode?: string | null; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 py-12 text-center">
      <p className="text-lg font-semibold">Chưa soạn được bài học.</p>
      <p className="text-muted-foreground text-sm">{describeError(errorCode)}</p>
      <Button size="xl" onClick={onRetry}>
        Thử lại
      </Button>
    </div>
  );
}
