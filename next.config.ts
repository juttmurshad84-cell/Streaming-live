import type { NextConfig } from "next";

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : undefined;

const isDev = process.env.NODE_ENV === "development";
// The dev server is reached through a per-sandbox preview hostname
// (https://<port>-<id>.e2b.app), which is not the host it was started with.
// Without this, Next.js answers 403 for dev assets and Server Actions that
// carry that Origin. Development only: the production config is unchanged.
const previewOrigins = ["*.e2b.app"];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  ...(isDev ? { allowedDevOrigins: previewOrigins } : {}),
  experimental: {
    serverActions: {
      // Avatar + banner can be 5 MB each; Next.js defaults to a 1 MB Server Action body.
      bodySizeLimit: "12mb",
      ...(isDev ? { allowedOrigins: previewOrigins } : {}),
    },
  },
  images: {
    // Thumbnails are served from Supabase Storage, Cloudflare Stream and
    // TheSportsDB (team badges). Add further hosts here deliberately.
    remotePatterns: [
      ...(supabaseHost ? [{ protocol: "https" as const, hostname: supabaseHost }] : []),
      { protocol: "https", hostname: "*.cloudflarestream.com" },
      { protocol: "https", hostname: "r2.thesportsdb.com" },
      { protocol: "https", hostname: "www.thesportsdb.com" },
      { protocol: "https", hostname: "i.ytimg.com" },
    ],
  },
  async headers() {
    const securityHeaders = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      // Kept in production; omitted in development so the preview iframe can embed the dev server.
      ...(isDev ? [] : [{ key: "X-Frame-Options", value: "SAMEORIGIN" }]),
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      {
        key: "Permissions-Policy",
        // camera/microphone are needed on our own origin for Go Live.
        value: "camera=(self), microphone=(self), geolocation=(), payment=()",
      },
      { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
    ];
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
