import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "d31hqr84vlcjuz.cloudfront.net",
      },
    ],
  },
};

export default nextConfig;
