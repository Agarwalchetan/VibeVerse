/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@vibeverse/shared-types", "@vibeverse/ui", "@vibeverse/ai-prompts"],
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
