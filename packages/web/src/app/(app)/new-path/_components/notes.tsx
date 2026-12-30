import { LEVEL_LABEL, type Preferences } from '@/api/learning-paths';

/** What the owl has noted so far, so the learner can check it while answering. */
export function Notes({ p }: { p: Preferences }) {
  const items = [
    ['Chủ đề', p.topic],
    ...(p.level ? [['Trình độ', LEVEL_LABEL[p.level]]] : []),
    ...(p.goal ? [['Mục tiêu', p.goal]] : []),
    ...(p.details ? [['Ghi chú', p.details]] : []),
  ];
  return (
    <section className="bg-card rounded-3xl border px-4 pt-3 pb-1">
      <h2 className="text-tint-ink text-sm font-extrabold">Cú đã ghi</h2>
      <dl className="divide-y">
        {items.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3 py-2.5">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className={value ? 'text-right font-extrabold' : 'text-muted-foreground'}>{value || 'Chưa có'}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
