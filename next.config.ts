import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Allow cross-origin requests from the preview gateway during development.
  // Dev-only: has no effect on production builds. See:
  // https://nextjs.org/docs/app/api-reference/config/next-config-js/allowedDevOrigins
  allowedDevOrigins: ["*.space-z.ai"],
  reactStrictMode: false,
};

export default nextConfig;
