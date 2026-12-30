import Link from 'next/link';

import type { CommunityPath } from '@/api/community';
import { Button } from '@/components/ui/button';

export function MatchRow({ course, disabled, onTake }: { course: CommunityPath; disabled: boolean; onTake: () => void }) {
  return (
    <div className="bg-card flex flex-wrap items-center gap-3 rounded-2xl border p-4">
      <Link href={`/community/${course.id}`} className="min-w-0 flex-1 font-semibold hover:underline">
        {course.title}
      </Link>
      <Button variant="outline" disabled={disabled} onClick={onTake}>
        {course.copiedPathId ? 'Mở khoá học' : 'Học khoá này'}
      </Button>
    </div>
  );
}
