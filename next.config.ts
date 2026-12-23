import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    // Import only the icons/modules that are used, not whole barrels.
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
};

export default nextConfig;
