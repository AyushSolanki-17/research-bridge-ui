import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";

/**
 * Files named `page.dev.tsx` are pages only while developing, such as the previews of the parts
 * and screens. A production build does not know them, so their addresses answer 404 there.
 */
export default function config(phase: string): NextConfig {
  const isDeveloping = phase === PHASE_DEVELOPMENT_SERVER;
  return {
    reactStrictMode: true,
    // Nobody needs to know what the server runs on.
    poweredByHeader: false,
    pageExtensions: isDeveloping ? ["dev.tsx", "tsx", "ts"] : ["tsx", "ts"],
    // `npm run types` checks the whole project with tsc before every build.
    typescript: { ignoreBuildErrors: true },
    turbopack: { root: import.meta.dirname },
  };
}
