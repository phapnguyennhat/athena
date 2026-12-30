import { Button } from '@/components/ui/button';

import { needsRestart } from '../_hooks/conversation';
import type { useNewPath } from '../_hooks/use-new-path';

export function GenerationFailed({ flow }: { flow: ReturnType<typeof useNewPath> }) {
  return (
    <div className="flex flex-col items-center gap-3 py-16">
      <p className="text-lg font-semibold">Chưa tạo được lộ trình.</p>
      {/* A rejected topic fails again on retry: the only way on is to change it in the chat. */}
      {flow.error?.code === 'TOPIC_REJECTED' ? null : needsRestart(flow.error) ? (
        <Button size="xl" onClick={flow.restart}>
          Soạn lại từ đầu
        </Button>
      ) : (
        <Button size="xl" onClick={flow.retryLoad ? flow.resume : flow.generate}>
          Thử lại
        </Button>
      )}
      <Button variant="ghost" onClick={flow.backToChat}>
        Quay lại trò chuyện
      </Button>
    </div>
  );
}
