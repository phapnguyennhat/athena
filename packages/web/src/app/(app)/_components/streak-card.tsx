import { Flame } from 'lucide-react';

import type { StreakView } from '@/api/learning';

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
