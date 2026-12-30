import { Loading } from '@/components/loading';
import { Owl } from '@/components/owl/owl';

import type { useNewPath } from '../_hooks/use-new-path';
import { GenerationFailed } from './generation-failed';

export function GeneratingStep({ flow }: { flow: ReturnType<typeof useNewPath> }) {
  if (flow.error) return <GenerationFailed flow={flow} />;
  return (
    <>
      <p role="status" className="text-muted-foreground text-center">
        Đang soạn lộ trình cho {flow.prefs.topic ?? 'bạn'}… việc này có thể mất vài chục giây.
      </p>
      <div className="flex justify-center">
        <Owl mood="note" size={160} />
      </div>
      <Loading />
    </>
  );
}
