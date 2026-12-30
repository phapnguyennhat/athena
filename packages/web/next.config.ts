import path from 'node:path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Self-contained server for the Docker image; left off locally so `next start` keeps working.
  output: process.env.NEXT_OUTPUT === 'standalone' ? 'standalone' : undefined,
  outputFileTracingRoot: path.join(__dirname, '../..'),
  // The pages use plain <img>; the Docker image ships without sharp.
  images: { unoptimized: true },
  // The owl clips are imported from packages/app, so Turbopack's root is the repo.
  turbopack: {
    root: path.join(__dirname, '../..'),
    rules: { '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' } },
  },
};

export default nextConfig;
