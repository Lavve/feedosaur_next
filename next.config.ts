import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'

const nextConfig: NextConfig = {
  devIndicators: false,
  reactStrictMode: true,
  output: 'standalone',
  // The migrations are read from disk at startup, so the bundler cannot see them
  outputFileTracingIncludes: {
    '/*': ['./db/migrations/**/*'],
  },
  // Images are shown as they are. The library for it is large, and different for
  // every kind of processor
  images: { unoptimized: true },
  outputFileTracingExcludes: {
    'next-server': ['./node_modules/.pnpm/{sharp,@img}*/**/*'],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
          // YouTube refuses to play embedded videos without a referrer
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
        ],
      },
    ]
  },
}

export default createNextIntlPlugin('./src/i18n/request.ts')(nextConfig)
