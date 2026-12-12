import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  /** Dev-only "N" badge: bottom-left, so it doesn't cover the chat dock (bottom-right). */
  devIndicators: { position: "bottom-left" },
};

export default nextConfig;
