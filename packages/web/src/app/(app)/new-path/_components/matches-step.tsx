import { PageTitle } from '@/components/page-title';
import { Button } from '@/components/ui/button';

import type { useNewPath } from '../_hooks/use-new-path';
import { MatchRow } from './match-row';

export function MatchesStep({ flow }: { flow: ReturnType<typeof useNewPath> }) {
  return (
    <>
      <PageTitle>Đã có khoá học tương tự</PageTitle>
      <p className="text-muted-foreground">Những khoá này gần với chủ đề của bạn. Học ngay một khoá, hoặc để AI soạn lộ trình mới.</p>
      {flow.matches.map((c) => (
        <MatchRow key={c.id} course={c} disabled={flow.checking} onTake={() => flow.take(c)} />
      ))}
      <Button size="xl" className="w-full" disabled={flow.checking} onClick={flow.generate}>
        Vẫn tạo khoá mới
      </Button>
      <Button variant="ghost" className="w-full" onClick={flow.backToChat}>
        Quay lại trò chuyện
      </Button>
    </>
  );
}
