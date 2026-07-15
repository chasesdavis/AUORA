import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  typedRoutes: true,
  allowedDevOrigins: ["127.0.0.1"],
  turbopack: { root: path.resolve(process.cwd(), "../..") },
  async redirects() {
    return [
      { source: "/components", destination: "/library?family=components", permanent: false },
      { source: "/sections", destination: "/library?family=sections", permanent: false },
      { source: "/templates", destination: "/library?family=templates", permanent: false },
      { source: "/backgrounds", destination: "/library?family=backgrounds", permanent: false },
      { source: "/motion", destination: "/library?family=motion", permanent: false },
      { source: "/mobile", destination: "/library?family=mobile", permanent: false },
      { source: "/agent-kits", destination: "/library?family=agent-kits", permanent: false },
      { source: "/library/:family(components|sections|templates|backgrounds|motion|mobile|agent-kits)", destination: "/library?family=:family", permanent: false },
      { source: "/product/:slug", destination: "/library", permanent: false },
      { source: "/r/:path*", destination: "/library", permanent: false },
      { source: "/sdk", destination: "/framework", permanent: false },
      { source: "/api", destination: "/framework", permanent: false },
      { source: "/mcp", destination: "/framework", permanent: false },
      { source: "/studio", destination: "/library", permanent: false },
      { source: "/cli", destination: "/docs/quickstart", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
