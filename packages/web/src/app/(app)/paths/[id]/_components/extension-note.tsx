import type { LearningPath } from '@/api/learning-paths';

const NOTE: Record<LearningPath['extension'], string> = {
  idle: 'Tiếp tục học để mở khoá các chương tiếp theo.',
  generating: 'AI đang soạn chương tiếp theo…',
  complete: 'Khoá học đã hoàn chỉnh.',
};

export function ExtensionNote({ extension }: { extension: LearningPath['extension'] }) {
  return (
    <p aria-live="polite" className="text-muted-foreground rounded-3xl border border-dashed px-4 py-3 text-sm">
      {NOTE[extension]}
    </p>
  );
}
