import type { NextConfig } from "next";

// Django backend (backend/ in this repo), reached from the Next.js server only.
const BACKEND_URL = (process.env.BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  // Website forms POST to /backend-api/enquiry/<category>; this forwards them to the backend's /api/ (same origin,
  // so no CORS). Django URLs end with a slash, so the destination adds it.
  async rewrites() {
    return [{ source: "/backend-api/:path*", destination: `${BACKEND_URL}/api/:path*/` }];
  },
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