import type { NextConfig } from "next";

const config: NextConfig = {
  serverExternalPackages: ["pg", "@electric-sql/pglite"],
  async redirects() {
    return [{ source: "/", destination: "/pt", permanent: false }];
  },
};

export default config;
