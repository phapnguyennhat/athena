import { useEffect } from 'react';
import {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { AnimatedView, View } from '@/tw';

function Dot({ index, still }: { index: number; still: boolean }) {
  const opacity = useSharedValue(still ? 0.6 : 0.3);
  useEffect(() => {
    if (still) return;
    opacity.value = withDelay(index * 150, withRepeat(withTiming(1, { duration: 450 }), -1, true));
    return () => cancelAnimation(opacity);
  }, [index, still, opacity]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return <AnimatedView style={style} className="h-2 w-2 rounded-full bg-ink-muted" />;
}

/** Dots in the owl's bubble while a reply is on its way. */
export function TypingDots() {
  const still = useReducedMotion();
  return (
    <View accessible accessibilityLabel="AI đang trả lời" accessibilityLiveRegion="polite" className="h-[25px] flex-row items-center gap-1.5">
      {[0, 1, 2].map((i) => (
        <Dot key={i} index={i} still={still} />
      ))}
    </View>
  );
}
