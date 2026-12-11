import type { NextConfig } from "next";

/**
 * Deployment:
 * - Default (Vercel / any Node host): standard Next.js build.
 * - STATIC_EXPORT=1: fully static export in `out/` for GitHub Pages.
 *   The app uses no server features, so nothing is lost; set
 *   NEXT_PUBLIC_BASE_PATH=/<repo> when serving from a project subpath.
 */
const staticExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  ...(staticExport
    ? {
        output: "export" as const,
        basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
        images: { unoptimized: true },
      }
    : {}),
};

export default nextConfig;
