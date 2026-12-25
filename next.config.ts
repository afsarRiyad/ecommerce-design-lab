import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Optional isolated cache dir (used by tooling/preview runs); default build output stays .next.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  experimental: {
    // Import only the icons/modules that are used, not whole barrels.
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
};

export default nextConfig;
