import { test } from "./fixtures";

/**
 * QA screenshots for the PR report (docs/qa/<slice>/).
 * Run: npm run test:e2e -- e2e/screenshots.spec.ts
 * Desktop project captures desktop, mobile project captures mobile.
 */
const dir = "docs/qa/2027-01-01-public-site";

test.describe("QA screenshots", () => {
  test.skip(({ browserName }) => browserName !== "chromium");

  test("capture key screens", async ({ page }, testInfo) => {
    const suffix = testInfo.project.name;
    await page.route("**/auth/v1/**", async (route) => {
      await route.fulfill({
        status: 401,
        contentType: "application/json",
        body: JSON.stringify({ msg: "no session" }),
      });
    });

    await page.goto("/");
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${dir}/landing-pt-BR-${suffix}.png`, fullPage: true });

    await page.goto("/login");
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${dir}/login-a-${suffix}.png`, fullPage: true });

    await page.goto("/es");
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${dir}/landing-es-${suffix}.png`, fullPage: true });

    await page.goto("/s/vagalume");
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${dir}/public-site-${suffix}.jpg`, fullPage: true, type: "jpeg" });
  });
});
