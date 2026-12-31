import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  // `npm run types` checks the whole project with tsc before every build.
  typescript: { ignoreBuildErrors: true },
  turbopack: { root: import.meta.dirname },
};

export default config;
