import { getRecommendations } from '@/api/community';
import { CourseGrid } from '@/components/community/course-grid';
import { SectionTitle } from '@/components/section-title';
import { useLoad } from '@/hooks/use-load';

/** `hidden` while searching; it stays mounted so clearing the search does not refetch. */
export function RecommendedCourses({ hidden }: { hidden: boolean }) {
  const { data } = useLoad(() => getRecommendations().catch(() => []));
  if (hidden || !data?.length) return null;
  return (
    <section className="space-y-3">
      <SectionTitle>Gợi ý cho bạn</SectionTitle>
      <CourseGrid courses={data} />
    </section>
  );
}
