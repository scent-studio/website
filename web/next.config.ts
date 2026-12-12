import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  turbopack: { root: __dirname },
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
    ],
    localPatterns: [{ pathname: '/media/**' }, { pathname: '/uploads/**' }, { pathname: '/*' }],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  experimental: {
    optimizePackageImports: ['lucide-react', 'framer-motion', 'recharts'],
  },
  async redirects() {
    return [
      { source: '/shop/:slug', destination: '/product/:slug', permanent: true },
      { source: '/privacy', destination: '/privacy-policy', permanent: true },
      { source: '/shipping', destination: '/shipping-policy', permanent: true },
      { source: '/returns', destination: '/return-policy', permanent: true },
      { source: '/returns-exchanges', destination: '/return-policy', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: '/:all*(svg|jpg|jpeg|png|webp|avif|ico|woff2)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ];
  },
};

export default nextConfig;
