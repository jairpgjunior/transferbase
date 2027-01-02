import { test, expect } from "./fixtures";

/**
 * Critical contract (issue #21): with PostHog enabled, loading the home
 * page must fire real network requests to eu.i.posthog.com. Regression
 * guard for the dynamic process.env bug, where the key never inlined
 * into the client bundle and zero requests left the browser.
 * Network is mocked in fixtures, so requests are observed, not sent.
 */
test("posthog fires requests to eu.i.posthog.com on page load", async ({ page }, testInfo) => {
  const posthogRequests: string[] = [];
  page.on("request", (r) => {
    const { hostname } = new URL(r.url());
    if (hostname === "eu.i.posthog.com" || hostname === "eu-assets.i.posthog.com") {
      posthogRequests.push(`${r.method()} ${r.url()}`);
    }
  });

  await page.goto("/");
  await expect
    .poll(() => posthogRequests.some((u) => new URL(u.split(" ")[1]).hostname === "eu.i.posthog.com"), {
      timeout: 15_000,
      message: `expected a request to eu.i.posthog.com, saw: ${posthogRequests.join(", ") || "none"}`,
    })
    .toBe(true);

  await page.screenshot({
    path: `docs/qa/posthog-network/home-${testInfo.project.name}.png`,
  });
});
