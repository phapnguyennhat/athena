import { Trash2 } from 'lucide-react';

import { BackLink } from '@/components/back-link';
import { Confirm } from '@/components/confirm';
import { Button } from '@/components/ui/button';

export function PathToolbar({ hides, onRemove }: { hides: boolean; onRemove: () => void }) {
  return (
    <div className="flex items-center justify-between">
      <BackLink href="/courses">Khoá học của tôi</BackLink>
      <Confirm
        trigger={
          <Button variant="ghost" size="icon" aria-label={hides ? 'Ẩn khoá học' : 'Xoá lộ trình'}>
            <Trash2 />
          </Button>
        }
        title={hides ? 'Ẩn khỏi khoá học của bạn?' : 'Xoá lộ trình?'}
        description={
          hides
            ? 'Khoá học vẫn hiển thị trong Cộng đồng.'
            : 'Bài học, bài kiểm tra và tiến độ của lộ trình này sẽ bị xoá. Chuỗi ngày học vẫn giữ nguyên.'
        }
        action={hides ? 'Ẩn' : 'Xoá'}
        onConfirm={onRemove}
      />
    </div>
  );
}
