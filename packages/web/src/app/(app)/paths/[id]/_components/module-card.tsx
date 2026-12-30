import type { LearningPath } from '@/api/learning-paths';

import { LessonRow } from './lesson-row';

export function ModuleCard({ module, number }: { module: LearningPath['modules'][number]; number: number }) {
  return (
    <section className="bg-card rounded-3xl border px-2 py-3">
      <p className="text-muted-foreground px-2 text-sm font-semibold">Chương {number}</p>
      <h2 className="mb-1 px-2 text-lg font-bold">{module.title}</h2>
      <ul>
        {module.lessons.map((l) => (
          <LessonRow key={l.id} id={l.id} title={l.title} status={l.status} />
        ))}
      </ul>
    </section>
  );
}
