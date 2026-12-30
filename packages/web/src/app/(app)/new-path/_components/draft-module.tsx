import { X } from 'lucide-react';

import type { LearningPath } from '@/api/learning-paths';
import { SectionTitle } from '@/components/section-title';
import { Button } from '@/components/ui/button';

export function DraftModule({
  module,
  canRemove,
  onRemove,
}: {
  module: LearningPath['modules'][number];
  canRemove: boolean;
  onRemove: (lessonIndex: number) => void;
}) {
  return (
    <section className="bg-card rounded-3xl border py-3 pr-2 pl-4">
      <SectionTitle>{module.title}</SectionTitle>
      <ul>
        {module.lessons.map((l, li) => (
          <li key={l.title} className="flex items-center gap-3">
            <span className="flex-1 py-2">{l.title}</span>
            <Button variant="ghost" size="icon" aria-label={`Bỏ bài ${l.title}`} disabled={!canRemove} onClick={() => onRemove(li)}>
              <X />
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
