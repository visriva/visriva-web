import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: false,
  // Cache Components hang on Cloudflare Workers (setTimeout); keep off until OpenNext #1318.
  cacheComponents: false,
  partialPrefetching: false,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      // Preserve legacy URLs that already have Google Search Console visibility.
      { source: "/ai-photo-booth-experiences", destination: "/services/ai-photo-booth", permanent: true },
      { source: "/vr-engagement", destination: "/games-vr", permanent: true },
      { source: "/wedding-photo-booth-bangalore", destination: "/services/photo-booth", permanent: true },
      { source: "/instant-photobooth-bengaluru", destination: "/services/photo-booth", permanent: true },
      { source: "/photo-booth", destination: "/services/photo-booth", permanent: true },
      { source: "/corporate-photo-booth-bangalore", destination: "/services/photo-booth", permanent: true },
      { source: "/live-magnet-station-wedding", destination: "/services/magnet-station", permanent: true },
      { source: "/event-gifting-station-bangalore", destination: "/ai-merchandise", permanent: true },

      { source: "/classic", destination: "/", permanent: true },
      { source: "/classic/:path*", destination: "/", permanent: true },
      { source: "/live", destination: "/", permanent: true },
      { source: "/live/:path*", destination: "/", permanent: true },

      { source: "/review", destination: "/reviews", permanent: true },
      { source: "/contact", destination: "/quote", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/api/health",
        headers: [{ key: "Cache-Control", value: "no-store, max-age=0" }],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(self), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;

import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
