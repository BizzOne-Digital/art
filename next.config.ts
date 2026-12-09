import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The intermediate Packages page was removed; keep old links working.
  async redirects() {
    return [{ source: "/packages", destination: "/pricing", permanent: true }];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
