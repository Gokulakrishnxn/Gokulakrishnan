import type { NextConfig } from "next";
import createMDX from "@next/mdx";

// Security headers for every route. (A strict CSP is left out: Next.js injects inline scripts.)
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  // nothing that reveals the source or the framework in production
  productionBrowserSourceMaps: false,
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // the PeterOS docs site is its own Vercel project, served under /peteros
  async rewrites() {
    return [
      { source: "/peteros", destination: "https://peteros-rust.vercel.app/peteros/" },
      { source: "/peteros/:path*", destination: "https://peteros-rust.vercel.app/peteros/:path*" },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  turbopack: {
    rules: {
      "*.css": {
        // CSS modules keep their default handling so class names stay scoped
        condition: { not: { path: /\.module\.css$/ } },
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const withMDX = createMDX({
  options: {
    // plugin names as strings so Turbopack can load them
    rehypePlugins: [["rehype-slug", {}]],
  },
});

export default withMDX(nextConfig);
