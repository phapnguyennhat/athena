import Link from 'next/link';

import type { LearningPath } from '@/api/learning-paths';
import { PageTitle } from '@/components/page-title';
import { ProgressBar } from '@/components/progress-bar';
import { Button } from '@/components/ui/button';

export function PathOverview({ path }: { path: LearningPath }) {
  // The first unfinished lesson in learning order is where "Học tiếp" goes.
  const next = path.modules.flatMap((m) => m.lessons).find((l) => l.status !== 'completed');
  const percent = Math.round((path.progress.done / Math.max(path.progress.total, 1)) * 100);
  return (
    <>
      <PageTitle>{path.title}</PageTitle>
      <p className="text-muted-foreground">{path.summary}</p>
      <div className="space-y-2">
        <ProgressBar done={path.progress.done} total={path.progress.total} />
        <p className="text-muted-foreground text-sm">
          {path.progress.done}/{path.progress.total} bài · {percent}%
        </p>
      </div>
      {next ? (
        <Button asChild size="xl" className="w-full">
          <Link href={`/lessons/${next.id}`}>{path.progress.done ? 'Học tiếp' : 'Bắt đầu bài đầu tiên'}</Link>
        </Button>
      ) : null}
    </>
  );
}
