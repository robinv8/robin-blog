import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Notion may throttle concurrent requests during prerendering.
  staticPageGenerationTimeout: 240,
  experimental: { cpus: 2 },
  async redirects() {
    return [{
      source: "/:path*",
      has: [{ type: "host", value: "www\\.robinren\\.me" }],
      destination: "https://robinren.me/:path*",
      permanent: true,
    }];
  },
};

export default nextConfig;
