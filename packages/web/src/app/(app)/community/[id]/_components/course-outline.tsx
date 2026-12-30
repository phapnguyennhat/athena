import type { CommunityPathDetail } from '@/api/community';

export function CourseOutline({ modules }: { modules: CommunityPathDetail['modules'] }) {
  return modules.map((m, mi) => (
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
  ));
}
