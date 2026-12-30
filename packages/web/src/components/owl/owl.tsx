'use client';

import dynamic from 'next/dynamic';

import type { Mood } from './owl-clips';

// lottie-web touches `document` on import.
const Player = dynamic(() => import('./owl-player').then((m) => m.OwlPlayer), { ssr: false });

/** Decorative, so hidden from screen readers. `flip` points the `teach` ruler to the right. */
export function Owl({ mood = 'idle', size, flip }: { mood?: Mood; size: number; flip?: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none shrink-0" style={{ width: size, height: size, scale: flip ? '-1 1' : undefined }}>
      <Player mood={mood} />
    </div>
  );
}
