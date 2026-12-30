import Link from 'next/link';

import type { CommunityPathDetail } from '@/api/community';
import { LEVEL_LABEL } from '@/api/learning-paths';
import { PageTitle } from '@/components/page-title';
import { Badge } from '@/components/ui/badge';

export function CourseSummary({ course }: { course: CommunityPathDetail }) {
  return (
    <>
      {course.category ? <p className="text-tint-ink text-sm font-semibold">{course.category.name}</p> : null}
      <PageTitle>{course.title}</PageTitle>
      <p className="text-muted-foreground text-sm">
        {[course.level && LEVEL_LABEL[course.level], `${course.lessonCount} bài`, `${course.copies} người học`]
          .filter(Boolean)
          .join(' · ')}
      </p>
      {course.tags.length ? (
        <div className="flex flex-wrap gap-2">
          {course.tags.map((t) => (
            <Badge key={t} asChild variant="secondary">
              <Link href={`/community?tag=${encodeURIComponent(t)}`}>#{t}</Link>
            </Badge>
          ))}
        </div>
      ) : null}
      <p className="text-muted-foreground">{course.summary}</p>
    </>
  );
}
