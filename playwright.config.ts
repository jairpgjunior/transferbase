import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3000";
// Fallback when Playwright's Chromium download is unavailable (CI/sandbox):
// PLAYWRIGHT_CHROMIUM_PATH=/opt/meta-chromium/chrome
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH;

export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: {
    baseURL,
    locale: "pt-BR",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    launchOptions: executablePath ? { executablePath } : undefined,
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        command:
          "E2E_FIXTURES=1 NEXT_PUBLIC_SUPABASE_URL=https://e2e-mock.supabase.co NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=e2e-mock-key NEXT_PUBLIC_POSTHOG_ENABLED=true NEXT_PUBLIC_POSTHOG_KEY=phc_e2e_mock NEXT_PUBLIC_POSTHOG_HOST=https://eu.i.posthog.com NEXT_PUBLIC_POSTHOG_OPT_OUT_UA_FILTER=true sh -c 'npm run build && npm run start -- --port 3000'",
        url: "http://localhost:3000",
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
});
