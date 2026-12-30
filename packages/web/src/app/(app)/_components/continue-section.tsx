import Link from 'next/link';

import type { Dashboard, PathSummary } from '@/api/learning';
import { PathRow } from '@/components/learning/path-row';
import { SectionTitle } from '@/components/section-title';
import { Button } from '@/components/ui/button';

/** The resume target as the featured card, then the other paths as compact rows. */
export function ContinueSection({ target, paths }: { target: Dashboard['continue']; paths: PathSummary[] }) {
  return (
    <section className="space-y-3">
      <SectionTitle>Tiếp tục học</SectionTitle>
      {target ? (
        <div className="bg-tint text-on-tint space-y-2 rounded-3xl p-5">
          <p className="text-sm font-semibold opacity-70">{target.pathTitle}</p>
          <p className="text-2xl font-extrabold">{target.lessonTitle}</p>
          <p className="text-sm opacity-70">
            {target.done}/{target.total} bài
          </p>
          <Button asChild size="xl" className="bg-on-tint hover:bg-on-tint/85 w-full text-white">
            <Link href={`/lessons/${target.lessonId}`}>Tiếp tục</Link>
          </Button>
        </div>
      ) : null}
      {paths
        .filter((p) => p.id !== target?.pathId)
        .map((p) => (
          <PathRow key={p.id} path={p} />
        ))}
    </section>
  );
}
