import type { LessonContent } from '@/api/learning';
import { SectionTitle } from '@/components/section-title';

/** Monospace only for code-like examples; prose reads badly in a fixed-width font. */
const looksLikeCode = (t: string) => /[;{}=<>]|\b(SELECT|FROM|WHERE|function|const|def|class|import|return)\b|^ {2,}/m.test(t);

export function ContentSection({ section }: { section: LessonContent['sections'][number] }) {
  return (
    <section className="space-y-2">
      <SectionTitle>{section.heading}</SectionTitle>
      <p className="whitespace-pre-line">{section.body}</p>
      {section.example ? (
        <div className="bg-muted rounded-2xl border p-4">
          <p className="text-muted-foreground text-xs font-bold tracking-wide">VÍ DỤ</p>
          <p className={`whitespace-pre-wrap ${looksLikeCode(section.example) ? 'overflow-x-auto font-mono text-sm' : ''}`}>
            {section.example}
          </p>
        </div>
      ) : null}
    </section>
  );
}
