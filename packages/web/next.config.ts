import path from 'node:path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // The owl clips are imported from packages/app, so Turbopack's root is the repo.
  turbopack: {
    root: path.join(__dirname, '../..'),
    rules: { '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' } },
  },
};

export default nextConfig;
