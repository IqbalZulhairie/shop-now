import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.ctfassets.net",
        pathname: "/hnk2vsx53n6l/**",
      },
    ],
  },
};

export default nextConfig;
