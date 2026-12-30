import { CircleCheck } from 'lucide-react';

import type { Lesson } from '@/api/learning';
import { PageTitle } from '@/components/page-title';

export function LessonHeader({ lesson }: { lesson: Lesson }) {
  return (
    <div>
      <p className="text-muted-foreground text-sm font-semibold">{lesson.moduleTitle}</p>
      <PageTitle>{lesson.title}</PageTitle>
      {lesson.status === 'completed' ? (
        <p className="text-muted-foreground mt-1 flex items-center gap-1.5 text-sm font-semibold">
          <CircleCheck className="size-4" /> Đã hoàn thành
        </p>
      ) : null}
    </div>
  );
}
