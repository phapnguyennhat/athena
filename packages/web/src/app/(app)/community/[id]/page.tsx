'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

import { BackLink, Loading, PageTitle, Retry } from '@/components/common';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { copyCommunityPath, getCommunityPath } from '@/lib/community-api';
import { describeError } from '@/lib/errors';
import { LEVEL_LABEL } from '@/lib/learning-paths-api';
import { useLoad } from '@/lib/use-load';

export default function CoursePreviewPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: course, error, reload } = useLoad(() => getCommunityPath(id), id);
  const [busy, setBusy] = useState(false);

  if (!course) return error ? <Retry onClick={reload} /> : <Loading />;

  const learn = async () => {
    if (course.copiedPathId) return router.push(`/paths/${course.copiedPathId}`);
    setBusy(true);
    try {
      const { id: pathId } = await copyCommunityPath(course.id);
      router.push(`/paths/${pathId}`);
    } catch (e) {
      toast.error(describeError(e));
      setBusy(false);
    }
  };

  return (
    <>
      <BackLink href="/community">Cộng đồng</BackLink>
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
      <Button size="xl" className="w-full" disabled={busy} onClick={learn}>
        {course.copiedPathId ? 'Tiếp tục học' : 'Học khoá này'}
      </Button>
      {course.modules.map((m, mi) => (
        <section key={mi} className="bg-card space-y-1 rounded-3xl border px-4 py-3">
          <p className="text-muted-foreground text-sm font-semibold">Chương {mi + 1}</p>
          <h2 className="text-lg font-bold">{m.title}</h2>
          <ul>
            {m.lessons.map((l, li) => (
              <li key={li} className="py-1">
                {l.title}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
