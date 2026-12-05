import type { NextConfig } from "next";

// The Django backend URL (local and live) is in app/lib/base-url.ts; every backend call uses it directly.
const nextConfig: NextConfig = {
  // Self-contained server (.next/standalone/server.js) so the GitHub Actions deploy can copy the build to
  // Hostinger and run it with plain `node server.js`, without installing packages on the server.
  output: "standalone",
  // Upgraded by `next upgrade --agent=security` (security-only Next.js updates).
  experimental: {
    agentUpgrade: "security",
  },
  // Removed pages: the old tours list and destination pages go to the tours page (keeping ?destination= / ?type=
  // filters and turning /destination/<slug> into a destination filter); tour types and activities go to the
  // tours page and services.
  async redirects() {
    return [
      { source: "/tours-page", destination: "/tours-filter-sidebar", permanent: true },
      { source: "/destination", destination: "/tours-filter-sidebar", permanent: true },
      { source: "/destination/:slug", destination: "/tours-filter-sidebar?destination=:slug", permanent: true },
      { source: "/tour-types", destination: "/tours-filter-sidebar", permanent: true },
      { source: "/activities", destination: "/services", permanent: true },
      { source: "/services/hostel-booking", destination: "/services/hotel-booking", permanent: true },
    ];
  },
};

export default nextConfig;