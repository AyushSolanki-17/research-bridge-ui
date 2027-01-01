import { defineConfig, devices } from "@playwright/test";

const { API_URL } = process.env;
// The tests write projects. Port 8000 is where a person's own server runs.
if (!API_URL || new URL(API_URL).port === "8000") {
  throw new Error(
    "Start an isolated server with `make try` in research-bridge-ai, then run `make e2e api=<its address>`.",
  );
}
const WEB_URL = "http://127.0.0.1:3190";

/** Tests of the whole product: the built web app, a real server and a real browser. */
export default defineConfig({
  testDir: "e2e",
  outputDir: ".e2e",
  fullyParallel: true,
  forbidOnly: true,
  reporter: "list",
  use: { baseURL: WEB_URL, channel: "chrome", trace: "retain-on-failure" },
  projects: [
    { name: "computer", use: { viewport: { width: 1440, height: 900 } } },
    {
      name: "phone",
      use: { ...devices["Pixel 7"], channel: "chrome" },
      testMatch: /screens\.spec\.ts$/,
    },
  ],
  webServer: {
    command: "npm run build && npx next start --hostname 127.0.0.1 --port 3190",
    url: WEB_URL,
    timeout: 120_000,
  },
});
