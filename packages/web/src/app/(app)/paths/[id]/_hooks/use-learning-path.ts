import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { toast } from 'sonner';

import { deletePath } from '@/api/learning';
import { getPath } from '@/api/learning-paths';
import { useLoad } from '@/hooks/use-load';
import { describeError } from '@/lib/errors';

export function useLearningPath(id: string) {
  const router = useRouter();
  const { data: path, error, reload } = useLoad(() => getPath(id), id);

  const generating = path?.extension === 'generating';
  useEffect(() => {
    if (!generating) return;
    const timer = setInterval(reload, 5000);
    return () => clearInterval(timer);
  }, [generating, reload]);

  // An active original is only hidden (it stays in Community); a copy or a draft is deleted.
  const hides = path?.status === 'active' && !path.isCopy;
  const remove = async () => {
    try {
      await deletePath(id);
      toast.success(hides ? 'Đã ẩn khoá học.' : 'Đã xoá lộ trình.');
      router.replace('/courses');
    } catch (e) {
      toast.error(describeError(e));
    }
  };

  return { path, error, reload, hides, remove };
}
