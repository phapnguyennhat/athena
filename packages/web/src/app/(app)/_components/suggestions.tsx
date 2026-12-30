'use client';

import Link from 'next/link';

import { getRecommendations, listCommunityPaths } from '@/api/community';
import { CourseGrid } from '@/components/community/course-grid';
import { SectionTitle } from '@/components/section-title';
import { useLoad } from '@/hooks/use-load';

/** Extra content: a failure just hides it. None recommended (all copied) → the community's courses. */
export function Suggestions() {
  const { data } = useLoad(async () => {
    const picks = await getRecommendations().catch(() => []);
    if (picks.length) return { title: 'Gợi ý cho bạn', courses: picks };
    return { title: 'Khoá học cộng đồng', courses: await listCommunityPaths({}).catch(() => []) };
  });
  if (!data?.courses.length) return null;
  return (
    <section className="space-y-3">
      <div className="flex items-baseline justify-between">
        <SectionTitle>{data.title}</SectionTitle>
        <Link href="/community" className="text-tint-ink font-bold">
          Xem tất cả
        </Link>
      </div>
      <CourseGrid courses={data.courses.slice(0, 6)} />
    </section>
  );
}
