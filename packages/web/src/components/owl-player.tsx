'use client';

import Lottie from 'lottie-react';
import { useState, useSyncExternalStore } from 'react';

// The clips are generated in the mobile app (assets/mascot/build.js); both clients share them.
import cheer from '../../../app/assets/mascot/cheer.json';
import encourage from '../../../app/assets/mascot/encourage.json';
import idle from '../../../app/assets/mascot/idle.json';
import note from '../../../app/assets/mascot/note.json';
import oops from '../../../app/assets/mascot/oops.json';
import teach from '../../../app/assets/mascot/teach.json';

const CLIPS = { idle, cheer, encourage, teach, note, oops };
export type Mood = keyof typeof CLIPS;
const LOOPS: Mood[] = ['idle', 'teach', 'note'];

const QUERY = '(prefers-reduced-motion: reduce)';
function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

/** `LOOPS` moods loop; the others play once, then rest on idle. */
export default function OwlPlayer({ mood }: { mood: Mood }) {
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
