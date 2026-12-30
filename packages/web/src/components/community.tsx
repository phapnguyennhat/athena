import Link from 'next/link';

import type { CommunityPath } from '@/lib/community-api';
import { LEVEL_LABEL } from '@/lib/learning-paths-api';

/** "Dữ liệu & AI · Cơ bản · 12 bài", skipping what the course lacks. */
const meta = (c: CommunityPath) =>
  [c.category?.name, c.level && LEVEL_LABEL[c.level], `${c.lessonCount} bài`].filter(Boolean).join(' · ');

/** "Dữ liệu & AI" → "DA", for a typographic cover. */
const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter((w) => /^\p{L}/u.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || '·';

export function CourseGrid({ courses }: { courses: CommunityPath[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {courses.map((c) => (
        <li key={c.id}>
          <Link href={`/community/${c.id}`} className="bg-card hover:border-tint block h-full overflow-hidden rounded-2xl border">
            <span className="bg-muted text-tint-ink flex aspect-video items-center justify-center text-4xl font-black">
              {c.thumbnailUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- remote YouTube thumbnail, already small.
                <img src={c.thumbnailUrl} alt="" className="size-full object-cover" />
              ) : (
                initials(c.category?.name)
              )}
            </span>
            <span className="block space-y-1 p-3.5">
              <span className="line-clamp-2 font-bold">{c.title}</span>
              <span className="text-muted-foreground block text-sm">{meta(c)}</span>
              <span className="text-muted-foreground block text-sm">{c.copies} người học</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
