import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  /** Dev-only "N" badge: bottom-right, so it doesn't cover the chat dock (bottom-left). */
  devIndicators: { position: "bottom-right" },
};

export default nextConfig;
