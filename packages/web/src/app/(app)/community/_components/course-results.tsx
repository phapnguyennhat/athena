import { listCommunityPaths } from '@/api/community';
import { CourseGrid } from '@/components/community/course-grid';
import { Loading } from '@/components/loading';
import { Retry } from '@/components/retry';
import { SectionTitle } from '@/components/section-title';
import { useLoad } from '@/hooks/use-load';

export function CourseResults({ q, category, tag }: { q: string; category?: string; tag?: string }) {
  const { data, error, reload } = useLoad(() => listCommunityPaths({ q, category, tag }), JSON.stringify([q, category, tag]));
  return (
    <section className="space-y-3">
      <SectionTitle>Khoá học</SectionTitle>
      {error ? (
        <Retry onClick={reload} />
      ) : !data ? (
        <Loading />
      ) : data.length ? (
        <CourseGrid courses={data} />
      ) : (
        <p className="text-muted-foreground">Chưa có khoá học phù hợp.</p>
      )}
    </section>
  );
}
