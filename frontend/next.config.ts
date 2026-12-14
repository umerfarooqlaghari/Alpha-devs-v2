import type { NextConfig } from "next";
import path from "path";

const frontendRoot = path.resolve(process.cwd());

const nextConfig: NextConfig = {
  reactCompiler: false,
  outputFileTracingRoot: frontendRoot,
  images: {
    formats: ["image/avif", "image/webp"],
    // Keep in step with OPTIMIZABLE_HOSTS in lib/image.ts.
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "**.amazonaws.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
  },
  rewrites: async () => {
    return {
      beforeFiles: [
        {
          source: '/api/:path*',
          destination: process.env.NEXT_PUBLIC_API_URL 
            ? `${process.env.NEXT_PUBLIC_API_URL}/api/:path*`
            : 'http://localhost:3001/api/:path*',
        },
      ],
    };
  },
};

export default nextConfig;
