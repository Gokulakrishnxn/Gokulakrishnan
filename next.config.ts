import type { NextConfig } from "next";

// Sent with every page, the same as on the old site.
const security = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const config: NextConfig = {
  devIndicators: false,
  // Fixed when the site is built, so "Updated" only moves when something is published.
  env: { BUILT_AT: new Date().toISOString() },
  poweredByHeader: false,
  headers: async () => [{ source: "/:path*", headers: security }],
  // Links to the old site keep working.
  redirects: async () => [
    { source: "/projects", destination: "/", permanent: true },
    { source: "/works/:path*", destination: "/", permanent: true },
    { source: "/contact", destination: "/", permanent: false },
    { source: "/blog/aria", destination: "/", permanent: true },
    { source: "/blog", destination: "/", permanent: true },
    { source: "/blog/:slug", destination: "/writing/:slug", permanent: true },
    { source: "/projects/quarix", destination: "https://www.quarix.one/", permanent: false },
    { source: "/projects/:slug", destination: "/:slug", permanent: true },
  ],
};
export default config;
