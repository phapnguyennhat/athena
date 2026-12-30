import Link from 'next/link';

import type { PathSummary } from '@/api/learning';
import { ProgressBar } from '@/components/progress-bar';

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
