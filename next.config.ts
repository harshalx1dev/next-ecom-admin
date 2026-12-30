import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'cdn.dummyjson.com' }
    ]
  },
  // `next dev` only: the upload widget calls the API on this origin, which vercel.json routes in production.
  async rewrites() {
    const api = process.env.NEXT_PUBLIC_SERVER_URL;
    if (process.env.NODE_ENV !== 'development' || !api) return [];
    return [{ source: '/api/cloudinary/sign', destination: `${api}/api/cloudinary/sign` }];
  }
};

export default nextConfig;
