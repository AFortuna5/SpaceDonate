import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async redirects() {
    return ['index', 'login', 'donate', 'dashboard', 'overlay'].map(name => ({
      source: `/${name}.html`, destination: name === 'index' ? '/' : `/${name}`, permanent: false,
    }))
  },
  async rewrites() {
    return [
      {
        source: '/auth/:path*',
        destination: '/api/auth/:path*',
      },
    ]
  },
}

export default nextConfig
