import { test as base, expect, type Locator, type Page } from "@playwright/test";

/**
 * Console/DevTools gate (Jair, 1 Jan 2027): every E2E test fails on
 * console.error / pageerror. Allowlist is only network resource failures
 * caused by our own route mocks (401/429) — documented, never app errors.
 */
export const CONSOLE_ALLOWLIST = [/^Failed to load resource/];

export const test = base.extend<{ consoleGate: void }>({
  consoleGate: [async ({ page }, use) => {
    // PostHog network is mocked in E2E (mock key in playwright.config).
    // Requests still fire and are observable via page.on("request"), but
    // nothing reaches the real project and no console noise leaks in.
    await page.route(/posthog\.com/, (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ featureFlags: {}, sessionRecording: false }),
      }),
    );
    const errors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error" && !CONSOLE_ALLOWLIST.some((r) => r.test(m.text())))
        errors.push(m.text());
    });
    page.on("pageerror", (e) => errors.push(String(e)));
    await use();
    expect(errors, "console/page errors (DevTools gate)").toEqual([]);
  }, { auto: true }],
});
export { expect };

/** Highlight an element for a QA screenshot. Selective use only:
 *  critical steps / failures (time+tokens), never every screenshot. */
export async function highlight(locator: Locator) {
  await locator.evaluate((el) => {
    const s = (el as HTMLElement).style;
    s.outline = "4px solid #E11D48"; s.outlineOffset = "3px";
    s.boxShadow = "0 0 0 8px rgba(225,29,72,.25)";
  });
}
export async function noHorizontalOverflow(page: Page) {
  return page.evaluate(() =>
    document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1);
}
