import type { Lesson } from '@/api/learning';
import { SectionTitle } from '@/components/section-title';

import { ContentSection } from './content-section';
import { LessonVideos } from './lesson-videos';

export function LessonContent({ lesson }: { lesson: Lesson }) {
  const c = lesson.content!;
  return (
    <article className="space-y-6 leading-7">
      <p className="text-lg">{c.intro}</p>
      {c.sections.map((s, i) => (
        <ContentSection key={i} section={s} />
      ))}
      <section className="bg-card rounded-3xl border p-5">
        <h2 className="text-lg font-bold">Ghi nhớ</h2>
        <ul className="marker:text-tint-ink list-disc pl-5">
          {c.takeaways.map((t, i) => (
            <li key={i}>{t}</li>
          ))}
        </ul>
      </section>
      {c.practice ? (
        <section className="bg-muted rounded-3xl p-5">
          <h2 className="text-muted-foreground text-sm font-bold tracking-wide">THỰC HÀNH</h2>
          <p className="whitespace-pre-line">{c.practice}</p>
        </section>
      ) : null}
      <section className="space-y-3">
        <SectionTitle>Video tham khảo</SectionTitle>
        <LessonVideos lesson={lesson} />
      </section>
    </article>
  );
}
