import { Trash2 } from 'lucide-react';

import type { PathSummary } from '@/api/learning';
import { Confirm } from '@/components/confirm';
import { PathRow } from '@/components/learning/path-row';
import { Button } from '@/components/ui/button';

export function CourseListItem({ path, onRemove }: { path: PathSummary; onRemove: () => void }) {
  return (
    <li className="flex items-center gap-2">
      <div className="min-w-0 flex-1">
        <PathRow path={path} />
      </div>
      <Confirm
        trigger={
          <Button variant="ghost" size="icon" aria-label={`${path.isCopy ? 'Xoá' : 'Ẩn'} ${path.title}`}>
            <Trash2 />
          </Button>
        }
        title={path.isCopy ? 'Xoá lộ trình?' : 'Ẩn khỏi khoá học của bạn?'}
        description={
          path.isCopy
            ? `"${path.title}" cùng bài học, bài kiểm tra và tiến độ sẽ bị xoá. Chuỗi ngày học vẫn giữ nguyên.`
            : 'Khoá học vẫn hiển thị trong Cộng đồng.'
        }
        action={path.isCopy ? 'Xoá' : 'Ẩn'}
        onConfirm={onRemove}
      />
    </li>
  );
}
