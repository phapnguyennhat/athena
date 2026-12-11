import { View } from '@/tw';

/** Progress as one bar per step, in the quiz's top row. */
export function Segments({ total, filled, label }: { total: number; filled: number; label: string }) {
  return (
    <View accessible accessibilityLabel={label} className="flex-1 flex-row gap-1.5">
      {Array.from({ length: total }, (_, i) => (
        <View key={i} className={`h-2.5 flex-1 rounded-full ${i < filled ? 'bg-tint' : 'bg-line'}`} />
      ))}
    </View>
  );
}
