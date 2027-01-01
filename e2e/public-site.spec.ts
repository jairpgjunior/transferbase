import { expect, test } from "./fixtures";
test("Ilha Grande fixture route page is fully localized, SEO organized", async ({ page }) => {
  await page.goto("/en/s/easy-transfer/routes/rio-ilha-grande");
  await expect(page.getByRole("heading", { name: /Rio de Janeiro to Ilha Grande/ })).toBeVisible();
  await expect(page.getByText(/Boat\. Conceição de Jacareí/)).toBeVisible();
  await expect(page.getByText(/Frequently asked questions/)).toBeVisible();
  await expect(page.getByText(/Coming soon|Em breve|Muy pronto/)).toHaveCount(0);
  await page.getByRole("link", { name: "Book", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/prototype\/booking\?variant=a/);
  await expect(page.getByRole("button", { name: "Book now" }).first()).toBeEnabled();
  // Store booking preserves operator, price and pickup window. No generic swap.
  await expect(page.getByText(/Easy Transfer Brazil\. transferbase\.app/)).toBeVisible();
  await expect(page.getByText(/Ilha Grande Transfers/)).toHaveCount(0);
  await expect(page.getByTestId("booking-total")).toHaveText(/R\$400/);
  await expect(page.getByText(/05:45 to 07:15/).first()).toBeVisible();
  await page.goto("/en/s/easy-transfer/routes/rio-ilha-grande");
  const body = await page.locator("body").innerText();
  expect(body).not.toMatch(/preço fixo|Barco|incluídos|lista de espera|Ver rota|Reservar|Perguntas frequentes/i);
  await expect(page).toHaveTitle(/Rio de Janeiro to Ilha Grande.*transfer/i);
  const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
  expect(canonical).toContain("/en/s/easy-transfer/routes/rio-ilha-grande");
  for (const lang of ["pt-BR", "en", "es", "x-default"]) {
    await expect(page.locator(`link[rel="alternate"][hreflang="${lang}"]`)).toHaveCount(1);
  }
  const ld = await page.locator('script[type="application/ld+json"]').innerText();
  expect(ld).toContain("FAQPage");
  expect(ld).toContain("Trip");

  await page.context().clearCookies();
  await page.goto("/s/easy-transfer/routes/rio-ilha-grande");
  await expect(page.getByText(/preço fixo/i).first()).toBeVisible();
  await expect(page.getByText(/Perguntas frequentes/)).toBeVisible();

  await page.goto("/es/s/easy-transfer/routes/rio-ilha-grande");
  await expect(page.getByText(/Precio fijo/i).first()).toBeVisible();
  await expect(page.getByText(/Preguntas frecuentes/)).toBeVisible();
  const esBody = await page.locator("body").innerText();
  expect(esBody).not.toMatch(/Fixed price|Frequently asked/i);

  await page.goto("/s/nao-existe");
  await expect(page.getByRole("heading", { name: "Página não encontrada" })).toBeVisible();
});
