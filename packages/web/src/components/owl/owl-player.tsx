'use client';

import Lottie from 'lottie-react';
import { useState, useSyncExternalStore } from 'react';

import { CLIPS, LOOPS, type Mood } from './owl-clips';

const QUERY = '(prefers-reduced-motion: reduce)';
function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

/** `LOOPS` moods loop; the others play once, then rest on idle. */
export function OwlPlayer({ mood }: { mood: Mood }) {
  const still = useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => true);
  const [finished, setFinished] = useState<Mood>();
  if (finished && finished !== mood) setFinished(undefined);
  const clip = finished === mood ? 'idle' : mood;
  return (
    <Lottie
      key={`${clip}-${still}`}
      animationData={CLIPS[clip]}
      autoplay={!still}
      loop={LOOPS.includes(clip) && !still}
      onComplete={() => setFinished(mood)}
    />
  );
}
