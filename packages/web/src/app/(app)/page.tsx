'use client';

import Link from 'next/link';

import { Loading, PageTitle, Retry, SectionTitle } from '@/components/common';
import { CourseGrid } from '@/components/community';
import { ContinueSection, StreakCard } from '@/components/learning';
import { Button } from '@/components/ui/button';
import { getRecommendations, listCommunityPaths } from '@/lib/community-api';
import { getDashboard } from '@/lib/learning-api';
import { useLoad } from '@/lib/use-load';

export default function HomePage() {
  const { data, error, reload } = useLoad(getDashboard);
  // Suggestions are extra: a failure just hides them. None recommended (all copied) → the community's courses.
  const suggestions = useLoad(async () => {
    const picks = await getRecommendations().catch(() => []);
    if (picks.length) return { title: 'Gợi ý cho bạn', courses: picks };
    return { title: 'Khoá học cộng đồng', courses: await listCommunityPaths({}).catch(() => []) };
  });

  return (
    <>
      <PageTitle>Chào bạn, học tiếp nào.</PageTitle>
      {!data ? (
        error ? <Retry onClick={reload} /> : <Loading />
      ) : (
        <>
          <StreakCard streak={data.streak} />
          {data.paths.length === 0 ? (
            <section className="bg-card space-y-3 rounded-3xl border p-5">
              <SectionTitle>Bắt đầu lộ trình đầu tiên</SectionTitle>
              <p className="text-muted-foreground">
                Kể cho AI bạn muốn học gì, AI sẽ soạn lộ trình theo trình độ và thời gian của bạn.
              </p>
              <Button asChild size="xl" className="w-full">
                <Link href="/new-path">Tạo lộ trình</Link>
              </Button>
            </section>
          ) : (
            <ContinueSection target={data.continue} paths={data.paths} />
          )}
        </>
      )}
      {suggestions.data?.courses.length ? (
        <section className="space-y-3">
          <div className="flex items-baseline justify-between">
            <SectionTitle>{suggestions.data.title}</SectionTitle>
            <Link href="/community" className="text-tint-ink font-bold">
              Xem tất cả
            </Link>
          </div>
          <CourseGrid courses={suggestions.data.courses.slice(0, 6)} />
        </section>
      ) : null}
    </>
  );
}
