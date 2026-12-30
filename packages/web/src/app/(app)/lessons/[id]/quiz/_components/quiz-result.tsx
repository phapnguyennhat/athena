import Link from 'next/link';

import type { AttemptResult } from '@/api/learning';
import { Owl } from '@/components/owl/owl';
import { Button } from '@/components/ui/button';

export function QuizResult({
  lessonId,
  result,
  completed,
  onRetry,
}: {
  lessonId: string;
  result: AttemptResult;
  completed: string | null;
  onRetry: () => void;
}) {
  const passed = result.correct === result.total;
  return (
    <>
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
        <Button size="xl" variant="outline" className="flex-1" onClick={onRetry}>
          Làm lại
        </Button>
        <Button asChild size="xl" className="flex-1">
          <Link href={`/lessons/${lessonId}`}>Về bài học</Link>
        </Button>
      </div>
    </>
  );
}
