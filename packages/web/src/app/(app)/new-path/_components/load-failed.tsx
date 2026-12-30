import { Button } from '@/components/ui/button';

export function LoadFailed({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 py-16">
      <p className="text-muted-foreground">Chưa tải được cuộc trò chuyện.</p>
      <Button onClick={onRetry}>Thử lại</Button>
    </div>
  );
}
