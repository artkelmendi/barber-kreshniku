import type { NextConfig } from "next";

// GitHub Pages serves the site from /barber-kreshniku — a Pages workflow would set GITHUB_PAGES=true.
const isPages = process.env.GITHUB_PAGES === "true";
const base = isPages ? "/barber-kreshniku" : "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  basePath: base,
  env: { NEXT_PUBLIC_BASE_PATH: base },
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
