import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-sans/700.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-serif/400.css";
import "@fontsource/ibm-plex-serif/400-italic.css";
import "@fontsource/ibm-plex-serif/600.css";
import "@/styles/globals.css";
import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import type { ReactNode } from "react";
import { APPLY_SAVED_THEME } from "@/features/appearance/data/theme";
import { ThemeWatcher } from "@/features/appearance/ThemeWatcher";
import { AppProviders } from "@/shell/AppProviders";
import { AppShell } from "@/shell/AppShell";

export const metadata: Metadata = { title: "Research Bridge" };
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: ReactNode }) {
  // Made for each page by `proxy.ts`. A script without it does not run.
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    // The script below changes the classes before React starts, so they may differ.
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed text of our own, run before the first paint so that the theme does not flash */}
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: APPLY_SAVED_THEME }} />
      </head>
      <body>
        <ThemeWatcher />
        <AppProviders>
          <AppShell>{children}</AppShell>
        </AppProviders>
      </body>
    </html>
  );
}
