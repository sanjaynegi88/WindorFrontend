import withSerwistInit from "@serwist/next";

process.env.SERWIST_SUPPRESS_TURBOPACK_WARNING = "1";

const withSerwist = withSerwistInit({
  swSrc: "app/sw.ts",
  swDest: "public/sw.js",
  disable: process.env.NODE_ENV === "development",
  // Automatically register the service worker
  register: true,
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {},
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '20mb',
    },  
    proxyClientMaxBodySize: "20mb",
  },
  output: 'standalone',
  async redirects() {
    return [
      {
        source: '/plan',
        destination: '/plans',
        permanent: false,
      },
    ];
  },
};

export default withSerwist(nextConfig);
