import { test, expect, noHorizontalOverflow } from "./fixtures";

test("logo prototype A B C bottom nav, sizes and backgrounds", async ({ page }) => {
  await page.goto("/prototype/logo?variant=a");
  await expect(page.getByRole("heading", { name: "A. Respiro equilibrado" })).toBeVisible();
  await expect(page.getByTestId("logo-mark-a").first()).toBeVisible();
  await expect(page.getByText("16px")).toBeVisible();
  await expect(page.getByText("192px")).toBeVisible();
  await expect(page.getByText(/base maior inferior/)).toBeVisible();
  await expect(page.getByText(/Padding 11/).first()).toBeVisible();
  await expect(page.getByTestId("logo-mark-a").first().locator("path")).toHaveCount(2);
  await expect(page.getByText("Azul Transferbase", { exact: true })).toBeVisible();
  await expect(page.getByText("Preto e branco", { exact: true })).toBeVisible();
  expect(await noHorizontalOverflow(page)).toBeTruthy();

  const nav = page.getByRole("navigation", { name: "Variants" });
  await nav.getByRole("link", { name: "B", exact: true }).click();
  await expect(page).toHaveURL(/variant=b/);
  await expect(page.getByRole("heading", { name: "B. Respiro forte" })).toBeVisible();

  await nav.getByRole("link", { name: "C", exact: true }).click();
  await expect(page).toHaveURL(/variant=c/);
  await expect(page.getByRole("heading", { name: "C. Mais respiro" })).toBeVisible();
  expect(await noHorizontalOverflow(page)).toBeTruthy();

  await nav.getByRole("link", { name: "A", exact: true }).click();
  await expect(page.getByRole("heading", { name: "A. Respiro equilibrado" })).toBeVisible();
});
