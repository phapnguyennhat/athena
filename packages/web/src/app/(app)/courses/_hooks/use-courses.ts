import { toast } from 'sonner';

import { deletePath, listPaths, type PathSummary } from '@/api/learning';
import { useLoad } from '@/hooks/use-load';
import { describeError } from '@/lib/errors';

export function useCourses() {
  const { data, setData, error, reload } = useLoad(listPaths);

  // Listed paths are active: an original is only hidden (it stays in Community), a copy is deleted.
  const remove = async (p: PathSummary) => {
    try {
      await deletePath(p.id);
      setData((list) => list?.filter((x) => x.id !== p.id) ?? null);
      toast.success(p.isCopy ? 'Đã xoá lộ trình.' : 'Đã ẩn khoá học.');
    } catch (e) {
      toast.error(describeError(e));
    }
  };

  return { courses: data, error, reload, remove };
}
