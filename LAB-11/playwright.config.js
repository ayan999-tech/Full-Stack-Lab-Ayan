import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 20000,
  expect: { timeout: 5000 },
  use: {
    baseURL: "http://127.0.0.1:4173",
    actionTimeout: 5000,
    navigationTimeout: 10000,
    ...devices["Desktop Chrome"],
  },
});
