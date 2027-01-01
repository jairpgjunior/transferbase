import { expect, test } from "./fixtures";
test("public site, route SEO page, draft secret, no broken traveller link", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /visão do viajante/i }).click();
  await expect(page).toHaveURL(/\/s\/vagalume/);
  await expect(page.getByRole("heading", { name: /Vagalume|Porto/i }).first()).toBeVisible();
  await expect(page.getByText(/76/)).toBeVisible();
  await page.getByRole("link", { name: /Ver rota/i }).click();
  await expect(page).toHaveURL(/routes\/porto-pinhao/);
  await expect(page.getByText(/São Bento/)).toBeVisible();
  const draft = await page.goto("/s/easy-transfer");
  expect(draft?.status()).toBe(404);
  await page.goto("/s/easy-transfer?draft=gtm-easy-transfer-preview");
  await expect(page.getByText(/Easy Transfer Brazil/)).toBeVisible();
  await expect(page.getByText(/Barco/)).toBeVisible();
  await expect(page.getByRole("button", { name: /Reservar/ })).toBeDisabled();
});
