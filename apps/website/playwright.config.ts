import { defineConfig, devices } from "@playwright/test"
import { APP_URL, appEnv, SERVICES_URL } from "./e2e/support/env"

export default defineConfig({
  testDir: "e2e",
  outputDir: "e2e/results",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 6,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: [["list"], ["html", { open: "never", outputFolder: "e2e/report" }]],
  use: {
    baseURL: APP_URL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "warmup", testMatch: "warmup.ts" },
    {
      name: "desktop",
      use: devices["Desktop Chrome"],
      testIgnore: "mobile.spec.ts",
      dependencies: ["warmup"],
    },
    {
      name: "mobile",
      use: devices["Pixel 7"],
      testMatch: "mobile.spec.ts",
      dependencies: ["warmup"],
    },
  ],
  webServer: [
    {
      command: "bun e2e/support/services.ts",
      url: `${SERVICES_URL}/health`,
    },
    {
      // the fake model is refused by a production build
      command: `next dev --port ${new URL(APP_URL).port}`,
      url: `${APP_URL}/signin`,
      env: appEnv(),
      timeout: 120_000,
    },
  ],
})
