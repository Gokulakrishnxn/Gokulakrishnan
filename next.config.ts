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
  // the Works page became Projects, and Projects is now the home page's Building section;
  // keep old links (and their search ranking) landing there. /projects/clipy still exists.
  async redirects() {
    return [
      { source: "/projects", destination: "/#building", permanent: true },
      { source: "/works", destination: "/#building", permanent: true },
      // only the old project pages; /works/*.png still serves the home page's preview images
      { source: "/works/:slug(finlio|kivo|peteros|quarix)", destination: "/#building", permanent: true },
      // a removed post; old links land on the blog instead of a 404
      { source: "/blog/aria", destination: "/blog", permanent: true },
    ];
  },
  // the PeterOS docs site is its own Vercel project, served under /peteros
  async rewrites() {
    return [
      { source: "/peteros", destination: "https://peteros-rust.vercel.app/peteros" },
      { source: "/peteros/:path*", destination: "https://peteros-rust.vercel.app/peteros/:path*" },
    ];
  },
  // room for an image uploaded from the blog dashboard (Vercel caps requests at 4.5 MB)
  experimental: {
    serverActions: { bodySizeLimit: "4mb" },
    // marks this app as upgraded by the Next.js security agent (16.4.2 -> 16.4.6)
    agentUpgrade: "security",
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
