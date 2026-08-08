import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  experimental: {
    serverComponentsExternalPackages: ['@prisma/client', 'prisma', 'sharp'],
  },
  // مهم: السماح بقراءة الملفات الثابتة من public/
  // لكن منع محاولة fs.writeFile في وقت البناء
  output: "standalone",
};

export default nextConfig;
