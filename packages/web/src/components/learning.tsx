import { Flame } from 'lucide-react';
import Link from 'next/link';

import { ProgressBar, SectionTitle } from '@/components/common';
import { Button } from '@/components/ui/button';
import type { Dashboard, PathSummary, StreakView } from '@/lib/learning-api';

/** Streak: flame + count + the current Mon–Sun week. */
export function StreakCard({ streak }: { streak: StreakView }) {
  // Index of the local 'YYYY-MM-DD' in a Mon–Sun week.
  const today = (new Date(`${streak.today}T00:00:00Z`).getUTCDay() + 6) % 7;
  return (
    <section className="bg-card rounded-3xl border p-5">
      <p className="flex items-center gap-3 text-2xl font-black">
        <Flame className="text-tint fill-tint size-9" />
        {streak.current} ngày liên tiếp
      </p>
      <p className="text-muted-foreground mt-1 text-sm">
        {streak.learnedToday ? 'Hôm nay bạn đã học xong. Giữ nhịp nhé.' : 'Học một bài hôm nay để giữ chuỗi.'}
      </p>
      <ul className="mt-4 flex justify-between">
        {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((day, i) => (
          <li key={day} className="flex flex-col items-center gap-1.5">
            <span
              className={`size-6 rounded-full ${streak.week[i] ? 'bg-tint' : i === today ? 'border-tint border-2' : 'border-mark-off border-2'}`}
            />
            <span className={`text-xs ${i === today ? 'font-bold' : 'text-muted-foreground'}`}>{day}</span>
            <span className="sr-only">{streak.week[i] ? 'đã học' : 'chưa học'}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function PathRow({ path }: { path: PathSummary }) {
  return (
    <Link href={`/paths/${path.id}`} className="bg-card hover:border-tint block space-y-2 rounded-2xl border p-4">
      <span className="flex items-center justify-between gap-3">
        <span className="truncate font-semibold">{path.title}</span>
        <span className="text-muted-foreground shrink-0 text-sm">
          {path.done}/{path.total} bài
        </span>
      </span>
      <ProgressBar done={path.done} total={path.total} />
      <span className="text-muted-foreground block truncate text-sm">
        {path.next ? `Tiếp theo: ${path.next.title}` : 'Đã hoàn thành lộ trình'}
      </span>
    </Link>
  );
}

/** The resume target as the featured card, then the other paths as compact rows. */
export function ContinueSection({ target, paths }: { target: Dashboard['continue']; paths: PathSummary[] }) {
  return (
    <section className="space-y-3">
      <SectionTitle>Tiếp tục học</SectionTitle>
      {target ? (
        <div className="bg-tint text-on-tint space-y-2 rounded-3xl p-5">
          <p className="text-sm font-semibold opacity-70">{target.pathTitle}</p>
          <p className="text-2xl font-extrabold">{target.lessonTitle}</p>
          <p className="text-sm opacity-70">
            {target.done}/{target.total} bài
          </p>
          <Button asChild size="xl" className="bg-on-tint hover:bg-on-tint/85 w-full text-white">
            <Link href={`/lessons/${target.lessonId}`}>Tiếp tục</Link>
          </Button>
        </div>
      ) : null}
      {paths
        .filter((p) => p.id !== target?.pathId)
        .map((p) => (
          <PathRow key={p.id} path={p} />
        ))}
    </section>
  );
}
