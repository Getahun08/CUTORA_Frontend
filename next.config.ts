import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Django's APPEND_SLASH 301-redirects /api/v1/me -> /api/v1/me/, and Next
     both strips a trailing slash from the incoming URL and drops it when
     capturing :path*. Together those produced an endless redirect loop on
     every DRF endpoint. skipTrailingSlashRedirect stops Next redirecting the
     browser; the rewrite below puts the slash back on the proxied path so
     Django is satisfied first time. (trailingSlash: true also fixes this but
     hangs `next dev` on Next 15.1.) */
  skipTrailingSlashRedirect: true,
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        // Trailing slash re-added: Next drops it from :path*, and Django's
        // APPEND_SLASH would otherwise 301 straight back into a loop.
        destination: `${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"}/api/:path*/`,
      },
      // allauth is mounted at the site root on the backend. Proxying it here
      // keeps every browser request same-origin, so the session and csrftoken
      // cookies are first-party and work on localhost, a LAN IP or a phone
      // alike. Without this the cookies belong to the backend's host and the
      // browser will not send them, giving "CSRF cookie not set".
      {
        source: "/_allauth/:path*",
        destination: `${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"}/_allauth/:path*`,
      },
    ];
  },
  images: {
    // next/image refuses any host not listed here. Media is served by Django
    // in development and by R2 in production, so both must be allowed or
    // every uploaded image renders as a broken optimiser request.
    remotePatterns: [
      { protocol: "http", hostname: "localhost" },
      { protocol: "http", hostname: "127.0.0.1" },
      {
        protocol: "https",
        hostname: "**.r2.cloudflarestorage.com",
      },
      {
        protocol: "https",
        hostname: "**.r2.dev",
      },
    ],
    formats: ["image/avif", "image/webp"],
    deviceSizes: [390, 640, 828, 1080, 1280, 1920],
    imageSizes: [48, 64, 96, 128, 200, 256, 384],
  },
};

export default nextConfig;
