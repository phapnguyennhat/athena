import Link from 'next/link';

import type { Lesson } from '@/api/learning';
import { Owl } from '@/components/owl/owl';
import { Button } from '@/components/ui/button';

export function LessonActions({ lesson }: { lesson: Lesson }) {
  const done = lesson.status === 'completed';
  return (
    <>
      <Link href={`/lessons/${lesson.id}/ask`} className="bg-card hover:border-tint flex items-center gap-3 rounded-3xl border p-3">
        <Owl mood="teach" size={72} />
        <span className="font-bold">Hỏi Cú Athena về bài này</span>
      </Link>
      {!done && lesson.path.status === 'active' ? (
        <p className="text-muted-foreground text-center text-sm">Trả lời đúng hết bài kiểm tra để hoàn thành bài.</p>
      ) : null}
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button asChild size="xl" className="flex-1" variant={done ? 'outline' : 'default'}>
          <Link href={`/lessons/${lesson.id}/quiz`}>{lesson.quiz?.lastAttempt ? 'Kiểm tra lại' : 'Làm bài kiểm tra'}</Link>
        </Button>
        {lesson.next ? (
          <Button asChild size="xl" className="flex-1" variant={done ? 'default' : 'outline'}>
            <Link href={`/lessons/${lesson.next.id}`}>Bài tiếp theo</Link>
          </Button>
        ) : null}
      </div>
    </>
  );
}
