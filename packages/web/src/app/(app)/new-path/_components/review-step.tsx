import type { LearningPath } from '@/api/learning-paths';
import { PageTitle } from '@/components/page-title';
import { Button } from '@/components/ui/button';

import type { useNewPath } from '../_hooks/use-new-path';
import { DraftModule } from './draft-module';

export function ReviewStep({ flow, path }: { flow: ReturnType<typeof useNewPath>; path: LearningPath }) {
  const { modules, lessonCount } = flow;
  return (
    <>
      <PageTitle>{path.title}</PageTitle>
      <p className="text-muted-foreground text-sm font-semibold">
        {modules.length} chương · {lessonCount} bài
      </p>
      <p className="text-muted-foreground">{path.summary}</p>
      {modules.map((m, mi) => (
        <DraftModule key={m.title} module={m} canRemove={lessonCount > 1} onRemove={(li) => flow.removeLesson(mi, li)} />
      ))}
      {flow.edited ? (
        <Button variant="ghost" className="w-full" onClick={flow.restoreModules}>
          Khôi phục bản gốc
        </Button>
      ) : null}
      <Button size="xl" className="w-full" onClick={flow.start}>
        Bắt đầu học
      </Button>
      <Button variant="ghost" className="w-full" onClick={flow.backToChat}>
        Quay lại trò chuyện
      </Button>
      <Button variant="ghost" className="w-full" onClick={flow.restart}>
        Soạn lại từ đầu
      </Button>
    </>
  );
}
