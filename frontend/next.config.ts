import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true, // Ignora o ESLint durante o processo de build
  },
  /* Outras configurações do Next.js */
};

export default nextConfig;
