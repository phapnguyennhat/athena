'use client';

import { Circle, CircleCheck, CircleDot, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { toast } from 'sonner';

import { BackLink, Confirm, Loading, PageTitle, ProgressBar, Retry } from '@/components/common';
import { Button } from '@/components/ui/button';
import { describeError } from '@/lib/errors';
import { deletePath } from '@/lib/learning-api';
import { getPath, type LearningPath, type LessonStatus } from '@/lib/learning-paths-api';
import { useLoad } from '@/lib/use-load';

const MARK: Record<LessonStatus, { Icon: typeof Circle; label: string; color: string }> = {
  completed: { Icon: CircleCheck, label: 'đã học', color: 'text-tint' },
  in_progress: { Icon: CircleDot, label: 'đang học', color: 'text-tint' },
  not_started: { Icon: Circle, label: 'chưa học', color: 'text-mark-off' },
};
const EXTENSION_NOTE: Record<LearningPath['extension'], string> = {
  idle: 'Tiếp tục học để mở khoá các chương tiếp theo.',
  generating: 'AI đang soạn chương tiếp theo…',
  complete: 'Khoá học đã hoàn chỉnh.',
};

export default function PathPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: path, error, reload } = useLoad(() => getPath(id), id);

  const generating = path?.extension === 'generating';
  useEffect(() => {
    if (!generating) return;
    const timer = setInterval(reload, 5000);
    return () => clearInterval(timer);
  }, [generating, reload]);

  if (!path) return error ? <Retry onClick={reload} /> : <Loading />;

  // An active original is only hidden (it stays in Community); a copy or a draft is deleted.
  const hides = path.status === 'active' && !path.isCopy;
  const remove = async () => {
    try {
      await deletePath(id);
      toast.success(hides ? 'Đã ẩn khoá học.' : 'Đã xoá lộ trình.');
      router.replace('/courses');
    } catch (e) {
      toast.error(describeError(e));
    }
  };
  // The first unfinished lesson in learning order is where "Học tiếp" goes.
  const next = path.modules.flatMap((m) => m.lessons).find((l) => l.status !== 'completed');
  const percent = Math.round((path.progress.done / Math.max(path.progress.total, 1)) * 100);

  return (
    <>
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
          onConfirm={remove}
        />
      </div>
      <PageTitle>{path.title}</PageTitle>
      <p className="text-muted-foreground">{path.summary}</p>
      <div className="space-y-2">
        <ProgressBar done={path.progress.done} total={path.progress.total} />
        <p className="text-muted-foreground text-sm">
          {path.progress.done}/{path.progress.total} bài · {percent}%
        </p>
      </div>
      {next ? (
        <Button asChild size="xl" className="w-full">
          <Link href={`/lessons/${next.id}`}>{path.progress.done ? 'Học tiếp' : 'Bắt đầu bài đầu tiên'}</Link>
        </Button>
      ) : null}
      {path.modules.map((m, mi) => (
        <section key={m.id} className="bg-card rounded-3xl border px-2 py-3">
          <p className="text-muted-foreground px-2 text-sm font-semibold">Chương {mi + 1}</p>
          <h2 className="mb-1 px-2 text-lg font-bold">{m.title}</h2>
          <ul>
            {m.lessons.map((l) => {
              const { Icon, label, color } = MARK[l.status];
              return (
                <li key={l.id}>
                  <Link href={`/lessons/${l.id}`} className="hover:bg-muted flex items-center gap-3 rounded-2xl px-2 py-2.5">
                    <Icon className={`size-4 shrink-0 ${color}`} aria-hidden />
                    <span className={l.status === 'completed' ? 'text-muted-foreground' : undefined}>{l.title}</span>
                    <span className="sr-only">, {label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {path.status === 'active' ? (
        <p aria-live="polite" className="text-muted-foreground rounded-3xl border border-dashed px-4 py-3 text-sm">
          {EXTENSION_NOTE[path.extension]}
        </p>
      ) : null}
    </>
  );
}
