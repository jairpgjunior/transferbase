import { expect, test } from "./fixtures";
test("public site, route SEO page, draft secret, no broken traveller link", async ({ page }) => {
  await page.goto("/");
  await page.locator('a[href="/s/vagalume"]').first().click();
  await page.waitForURL(/\/s\/vagalume/);
  await expect(page.getByRole("heading", { name: /Vagalume|Porto/i }).first()).toBeVisible();
  await expect(page.getByText(/76/)).toBeVisible();
  await page.getByRole("link", { name: /Ver rota/i }).click();
  await page.waitForURL(/routes\/porto-pinhao/);
  await expect(page.getByText(/São Bento/).first()).toBeVisible();
  await page.goto("/s/easy-transfer");
  await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
  await page.goto("/s/easy-transfer?draft=gtm-easy-transfer-preview");
  await expect(page.getByText(/Easy Transfer Brazil/)).toBeVisible();
  await expect(page.getByText(/Barco/)).toBeVisible();
  await expect(page.getByRole("button", { name: /Reservar/ })).toBeDisabled();
});
