import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  async redirects() {
    // Alternate hostnames that serve this Worker and must 301 to the
    // canonical custom domain.
    const altHosts = ["drum.scorelab.workers.dev", "www.drumscorelab.com"];
    const toCanonical = altHosts.flatMap((host) => [
      {
        source: "/",
        has: [{ type: "host" as const, value: host }],
        destination: "https://drumscorelab.com/",
        permanent: true,
      },
      {
        source: "/:path+",
        has: [{ type: "host" as const, value: host }],
        destination: "https://drumscorelab.com/:path+",
        permanent: true,
      },
    ]);
    return [
      ...toCanonical,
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
