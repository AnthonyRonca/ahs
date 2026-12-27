import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:4319";

export default defineConfig({
  testDir: "./tests",
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
    { name: "iphone", use: { ...devices["iPhone 13"] } },
  ],
  webServer: {
    command: "next start --hostname 127.0.0.1 --port 4319",
    url: baseURL,
    reuseExistingServer: false,
  },
});
