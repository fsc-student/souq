import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // A small self-contained server for the production Docker image (video 213).
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Profile photos go through a Server Action; the app itself refuses files over 5 MB.
    serverActions: { bodySizeLimit: "6mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
