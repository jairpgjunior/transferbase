import { test, expect, noHorizontalOverflow } from "./fixtures";

test("logo prototype A B C bottom nav, sizes and backgrounds", async ({ page }) => {
  await page.goto("/prototype/logo?variant=a");
  await expect(page.getByRole("heading", { name: "A. Referência teste 2" })).toBeVisible();
  await expect(page.getByTestId("logo-mark-a").first()).toBeVisible();
  await expect(page.getByText("16px")).toBeVisible();
  await expect(page.getByText("192px")).toBeVisible();
  await expect(page.getByText(/Elemento inferior mais estreito/)).toBeVisible();
  await expect(page.getByText(/Inferior 71%/).first()).toBeVisible();
  await expect(page.getByText("Azul Transferbase", { exact: true })).toBeVisible();
  await expect(page.getByText("Preto e branco", { exact: true })).toBeVisible();
  expect(await noHorizontalOverflow(page)).toBeTruthy();

  const nav = page.getByRole("navigation", { name: "Variants" });
  await nav.getByRole("link", { name: "B", exact: true }).click();
  await expect(page).toHaveURL(/variant=b/);
  await expect(page.getByRole("heading", { name: "B. Equilibrada" })).toBeVisible();

  await nav.getByRole("link", { name: "C", exact: true }).click();
  await expect(page).toHaveURL(/variant=c/);
  await expect(page.getByRole("heading", { name: "C. Superiores fortes" })).toBeVisible();
  expect(await noHorizontalOverflow(page)).toBeTruthy();

  await nav.getByRole("link", { name: "A", exact: true }).click();
  await expect(page.getByRole("heading", { name: "A. Referência teste 2" })).toBeVisible();
});
