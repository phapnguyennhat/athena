import { Circle, CircleCheck, CircleDot } from 'lucide-react';
import Link from 'next/link';

import type { LessonStatus } from '@/api/learning-paths';

const MARK: Record<LessonStatus, { Icon: typeof Circle; label: string; color: string }> = {
  completed: { Icon: CircleCheck, label: 'đã học', color: 'text-tint' },
  in_progress: { Icon: CircleDot, label: 'đang học', color: 'text-tint' },
  not_started: { Icon: Circle, label: 'chưa học', color: 'text-mark-off' },
};

export function LessonRow({ id, title, status }: { id: string; title: string; status: LessonStatus }) {
  const { Icon, label, color } = MARK[status];
  return (
    <li>
      <Link href={`/lessons/${id}`} className="hover:bg-muted flex items-center gap-3 rounded-2xl px-2 py-2.5">
        <Icon className={`size-4 shrink-0 ${color}`} aria-hidden />
        <span className={status === 'completed' ? 'text-muted-foreground' : undefined}>{title}</span>
        <span className="sr-only">, {label}</span>
      </Link>
    </li>
  );
}
