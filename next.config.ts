import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/pricing.html", destination: "/pricing", permanent: true },
      { source: "/pricing-tool.html", destination: "/pricing#quote", permanent: true },
      { source: "/agents.html", destination: "/agents", permanent: true },
      { source: "/dashboard", destination: "/app/brochures", permanent: true },
      { source: "/dashboard.html", destination: "/app/brochures", permanent: true },
      { source: "/guide", destination: "/app/brochures", permanent: true },
      { source: "/app/addons", destination: "/app/3d-jobs", permanent: true },
    ];
  },
  async rewrites() {
    return {
        beforeFiles: [
        { source: "/", destination: "/index-mosaic.html" },
        { source: "/index.html", destination: "/classic-home.html" },
        { source: "/a/active-life", destination: "/a/active-life.html" },
        { source: "/a/active-life-properties", destination: "/a/active-life-properties.html" },
        { source: "/a/matthew-pfohl", destination: "/a/matthew-pfohl.html" },
        { source: "/alp", destination: "/alp/index.html" },
        { source: "/alp/matthew-pfohl", destination: "/alp/matthew-pfohl.html" },
        { source: "/alp/danny-oconnell", destination: "/alp/danny-oconnell.html" },
        { source: "/sf", destination: "/sf/index.html" },
        { source: "/all", destination: "/all.html" },
        { source: "/any-brand", destination: "/all.html" },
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
