import { Button } from '@/components/ui/button';

export function Retry({ onClick }: { onClick: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 py-16">
      <p className="text-muted-foreground">Chưa tải được. Kiểm tra mạng rồi thử lại.</p>
      <Button variant="outline" onClick={onClick}>
        Thử lại
      </Button>
    </div>
  );
}
