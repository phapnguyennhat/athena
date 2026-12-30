import type { JobView } from '@/api/learning-paths';
import { Loading } from '@/components/loading';
import { Retry } from '@/components/retry';
import { Button } from '@/components/ui/button';
import { describeError } from '@/lib/errors';

export function QuizPending({
  job,
  failed,
  onReload,
  onGenerate,
}: {
  job: JobView | null;
  failed: boolean;
  onReload: () => void;
  onGenerate: () => void;
}) {
  if (job?.status === 'failed') {
    return (
      <div className="flex flex-col items-center gap-3 py-12 text-center">
        <p className="text-lg font-semibold">Chưa tạo được bài kiểm tra.</p>
        <p className="text-muted-foreground text-sm">{describeError(job.errorCode)}</p>
        <Button size="xl" onClick={onGenerate}>
          Thử lại
        </Button>
      </div>
    );
  }
  if (failed) return <Retry onClick={onReload} />;
  return (
    <>
      <p role="status" className="text-muted-foreground">
        Đang chuẩn bị bài kiểm tra…
      </p>
      <Loading />
    </>
  );
}
