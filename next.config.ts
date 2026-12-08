import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Photos are uploaded one at a time, but give server actions headroom under Vercel's ~4.5 MB cap.
  experimental: { serverActions: { bodySizeLimit: "4.5mb" } },
};

export default nextConfig;
