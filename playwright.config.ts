import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: "http://127.0.0.1:3100",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop-chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile-chromium", use: { ...devices["Pixel 7"] } },
    // Safari は、対応環境の確かめ（@compat）だけを流す。Edge は Chromium と同じエンジンのため、chromium で確かめる
    {
      name: "desktop-webkit",
      use: { ...devices["Desktop Safari"] },
      grep: /@compat/,
    },
    {
      name: "mobile-webkit",
      use: { ...devices["iPhone 15"] },
      grep: /@compat/,
    },
  ],
  webServer: {
    command: "pnpm build && pnpm start --port 3100",
    url: "http://127.0.0.1:3100",
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
