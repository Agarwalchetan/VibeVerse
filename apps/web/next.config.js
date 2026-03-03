const { config: loadEnv } = require("dotenv");
const { resolve } = require("path");

// Load the single root-level .env file.
// next.config.js runs from apps/web, so ../../.env = repo root.
loadEnv({ path: resolve(__dirname, "../../.env") });

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: [
    "@vibeverse/shared-types",
    "@vibeverse/ui",
    "@vibeverse/ai-prompts",
  ],

  // Expose NEXT_PUBLIC_ vars that come from the root .env.
  // Next.js automatically forwards any env var that starts with NEXT_PUBLIC_
  // as long as they are present in process.env at build time — which the
  // loadEnv() call above ensures.
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_LIVEKIT_URL: process.env.NEXT_PUBLIC_LIVEKIT_URL,
  },

  images: {
    remotePatterns: [
      { protocol: "https", hostname: "i.scdn.co" },
      { protocol: "https", hostname: "img.youtube.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
  },

  experimental: {
    serverComponentsExternalPackages: ["@prisma/client"],
  },
};

module.exports = nextConfig;
