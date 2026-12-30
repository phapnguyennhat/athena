import type { Dashboard } from '@/api/learning';
import { SectionTitle } from '@/components/section-title';

export function JourneyStats({ dashboard }: { dashboard: Dashboard }) {
  const stats = [
    ['Chuỗi hiện tại', `${dashboard.streak.current} ngày`],
    ['Kỷ lục', `${dashboard.streak.longest} ngày`],
    ['Bài đã học', dashboard.totals.completedLessons],
    ['Lần làm bài kiểm tra', dashboard.totals.quizAttempts],
    ['Lộ trình', dashboard.totals.paths],
  ];
  return (
    <section className="space-y-2">
      <SectionTitle>Hành trình học</SectionTitle>
      <dl className="bg-card divide-y rounded-2xl border px-4">
        {stats.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3 py-3">
            <dt>{label}</dt>
            <dd className="text-muted-foreground font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
