import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: false,
  env: {
    NEXT_PUBLIC_THEGRAPH_ENDPOINT: process.env.NEXT_PUBLIC_THEGRAPH_ENDPOINT,
  },
}

export default nextConfig
