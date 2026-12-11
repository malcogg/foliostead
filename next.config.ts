import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return {
        beforeFiles: [
        { source: "/", destination: "/index-mosaic.html" },
        { source: "/index.html", destination: "/classic-home.html" },
        { source: "/dashboard", destination: "/dashboard.html" },
        { source: "/guide", destination: "/dashboard.html" },
      ],
    };
  },
  cacheComponents: true,
  partialPrefetching: true,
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
