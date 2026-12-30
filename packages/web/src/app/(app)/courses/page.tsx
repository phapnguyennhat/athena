'use client';

import { Trash2 } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

import { Confirm, Loading, PageTitle, Retry } from '@/components/common';
import { PathRow } from '@/components/learning';
import { Button } from '@/components/ui/button';
import { describeError } from '@/lib/errors';
import { deletePath, listPaths, type PathSummary } from '@/lib/learning-api';
import { useLoad } from '@/lib/use-load';

export default function CoursesPage() {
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

  return (
    <>
      <PageTitle>Khoá học của tôi</PageTitle>
      {!data ? (
        error ? <Retry onClick={reload} /> : <Loading />
      ) : data.length === 0 ? (
        <>
          <p className="text-muted-foreground">Bạn chưa có lộ trình nào.</p>
          <Button asChild size="xl">
            <Link href="/new-path">Tạo lộ trình với AI</Link>
          </Button>
        </>
      ) : (
        <ul className="space-y-3">
          {data.map((p) => (
            <li key={p.id} className="flex items-center gap-2">
              <div className="min-w-0 flex-1">
                <PathRow path={p} />
              </div>
              <Confirm
                trigger={
                  <Button variant="ghost" size="icon" aria-label={`${p.isCopy ? 'Xoá' : 'Ẩn'} ${p.title}`}>
                    <Trash2 />
                  </Button>
                }
                title={p.isCopy ? 'Xoá lộ trình?' : 'Ẩn khỏi khoá học của bạn?'}
                description={
                  p.isCopy
                    ? `"${p.title}" cùng bài học, bài kiểm tra và tiến độ sẽ bị xoá. Chuỗi ngày học vẫn giữ nguyên.`
                    : 'Khoá học vẫn hiển thị trong Cộng đồng.'
                }
                action={p.isCopy ? 'Xoá' : 'Ẩn'}
                onConfirm={() => remove(p)}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
