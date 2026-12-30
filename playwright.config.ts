import { defineConfig } from "@playwright/test";

const baseURL = process.env.SITE_URL || "http://127.0.0.1:4322/dieta-v2/";
export default defineConfig({
  testDir: "./tests",
  testMatch: "*.spec.ts",
  use: { baseURL, timezoneId: "Europe/Rome" },
  projects: [
    {
      name: "mobile",
      use: {
        browserName: "chromium",
        viewport: { width: 375, height: 812 },
        isMobile: true,
        hasTouch: true,
      },
    },
    { name: "desktop", use: { browserName: "chromium", viewport: { width: 1440, height: 900 } } },
    {
      name: "webkit",
      use: {
        browserName: "webkit",
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  webServer: process.env.SITE_URL
    ? undefined
    : {
        command: "npm run preview -- --ignore-lock --host 127.0.0.1 --port 4322",
        url: baseURL,
        reuseExistingServer: true,
      },
});
