import { Loading } from '@/components/loading';

export function LessonGenerating() {
  return (
    <>
      <p role="status" className="text-muted-foreground">
        Đang soạn bài học…
      </p>
      <Loading />
    </>
  );
}
