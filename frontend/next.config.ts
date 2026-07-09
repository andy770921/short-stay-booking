import path from 'path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname, '../'),
  transpilePackages: ['lodash-es'],
  // Serve bundled /public images directly instead of via the on-demand
  // /_next/image optimizer, so property photos render reliably in every
  // environment (dev, `next start`, and static hosts).
  images: { unoptimized: true },
  eslint: {
    // Linting is handled at the monorepo root via `npm run lint`.
    // next build should not duplicate it (root .eslintrc.js paths don't
    // resolve correctly when ESLint runs from inside the frontend/ directory).
    ignoreDuringBuilds: true,
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000'}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
