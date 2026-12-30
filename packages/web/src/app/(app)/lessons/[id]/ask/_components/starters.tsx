import { QuickReplies } from '@/components/quick-replies';

const STARTERS = ['Giải thích dễ hiểu hơn', 'Cho thêm ví dụ', 'Chỗ nào hay bị nhầm?'];

export function Starters({ onAsk }: { onAsk: (question: string) => void }) {
  return (
    <div className="space-y-2.5">
      <p className="text-muted-foreground">Mình là Cú Athena. Bài này chưa rõ chỗ nào, cứ hỏi mình nhé.</p>
      <QuickReplies options={STARTERS} onPick={onAsk} />
    </div>
  );
}
