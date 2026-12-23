import type { NextConfig } from "next";

const adminApiUrl = process.env.ADMIN_API_URL || "http://127.0.0.1:8000";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/admin/:path*",
        destination: `${adminApiUrl}/api/admin/:path*`,
      },
    ];
  },
};

export default nextConfig;
