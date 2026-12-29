import type { NextConfig } from "next";

const config: NextConfig = {
  devIndicators: false,
  // Fixed when the site is built, so "Updated" only moves when something is published.
  env: { BUILT_AT: new Date().toISOString() },
  // Links to the old site keep working.
  redirects: async () => [
    { source: "/blog", destination: "/", permanent: true },
    { source: "/blog/:slug", destination: "/writing/:slug", permanent: true },
    { source: "/projects/quarix", destination: "https://www.quarix.one/", permanent: false },
    { source: "/projects/:slug", destination: "/:slug", permanent: true },
    { source: "/knowledge", destination: "/dog-eared", permanent: false },
  ],
};
export default config;
