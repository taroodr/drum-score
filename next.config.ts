import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      // The workers.dev hostname still serves this Worker; send it to the
      // canonical custom domain so the site isn't indexed under two origins.
      // Root is split out: with "/:path*" an empty path left a literal
      // ":path*" in the Location header on OpenNext/Workers.
      {
        source: "/",
        has: [{ type: "host", value: "drum.scorelab.workers.dev" }],
        destination: "https://drumscorelab.com/",
        permanent: true,
      },
      {
        source: "/:path+",
        has: [{ type: "host", value: "drum.scorelab.workers.dev" }],
        destination: "https://drumscorelab.com/:path+",
        permanent: true,
      },
      {
        source: "/@:username([A-Za-z0-9_]{3,20})",
        destination: "/:username",
        permanent: true,
      },
      {
        source: "/u/:username([A-Za-z0-9_]{3,20})",
        destination: "/:username",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
