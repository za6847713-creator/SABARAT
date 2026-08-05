import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  // دعم رفع الملفات الكبيرة (فيديوهات حتى 250MB)
  experimental: {
    serverActions: {
      bodySizeLimit: "250mb",
    },
  },
  // تحسين الصور
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60,
  },
};

export default nextConfig;
