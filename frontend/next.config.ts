import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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