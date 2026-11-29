import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // data/*.json is read with fs at runtime (local backend); make sure the
  // files ship inside every serverless function on Vercel.
  outputFileTracingIncludes: {
    '/*': ['./data/**/*.json'],
  },
};

export default nextConfig;
