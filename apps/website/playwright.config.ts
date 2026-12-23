import { existsSync } from "node:fs";

import { defineConfig, devices } from "@playwright/test";

// See vitest.config.ts for why this exists.
const PRESTAGED_CHROMIUM = "/opt/pw-browsers/chromium";
const chromiumExecutablePath = existsSync(PRESTAGED_CHROMIUM) ? PRESTAGED_CHROMIUM : undefined;

// The site is built against a stand-in calendar on another origin, like the
// real one, so a call can be booked, moved and canceled in the tests.
const BOOKING_API = "http://127.0.0.1:4100";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },
  // In this order: the build reads what can be booked.
  webServer: [
    {
      command: "node e2e/booking-api-server.mjs 4100",
      url: `${BOOKING_API}/api/public/booking/byldiq`,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: "pnpm build && pnpm start",
      url: "http://localhost:3000",
      env: { NEXT_PUBLIC_BOOKING_API_URL: BOOKING_API },
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
    },
  ],
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        launchOptions: { executablePath: chromiumExecutablePath },
      },
    },
  ],
});
