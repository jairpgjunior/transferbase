import { test, expect } from "./fixtures";

test("booking A B C bottom nav, live summary, map, validation, waitlist, share URL", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  // Next keeps the previous locale tree mounted but display:none after a
  // language switch, so assert on the visible summary only.
  const total = page.locator('[data-testid="booking-total"]:visible');
  await page.goto("/prototype/booking?from=ipanema&to=araca&date=2027-06-12&time=10:30&pax=2");
  await expect(page.getByText(/\{origin\}|\{destination\}|Em breve|Coming soon/)).toHaveCount(0);
  await expect(page.getByLabel("De onde")).toHaveValue("ipanema");
  await expect(page.getByLabel("Para onde")).toHaveValue("araca");
  await expect(total).toHaveText(/R\$\s?480/);
  await expect(page.getByText(/janela de horário/).first()).toBeVisible();

  // Address click renders on map with complete-address popup. Zoom controls work.
  await page.getByRole("button", { name: /Praia do Araçá\. Estrada do Araçá/ }).last().click();
  await expect(page.locator("div[role=status]").filter({ hasText: "píer da Praia do Araçá, Ilha Grande, Angra dos Reis" })).toBeVisible();
  await page.getByRole("button", { name: "Aproximar mapa" }).click();
  await page.getByRole("button", { name: "Afastar mapa" }).click();
  await page.getByRole("button", { name: "Ver rota inteira" }).click();
  const switcherBox = await page.getByRole("button", { name: /Idioma/ }).boundingBox();
  const titleBox = await page.getByRole("heading", { level: 1 }).boundingBox();
  expect(switcherBox && titleBox && (switcherBox.x >= titleBox.x + titleBox.width || titleBox.x >= switcherBox.x + switcherBox.width || switcherBox.y >= titleBox.y + titleBox.height || titleBox.y >= switcherBox.y + switcherBox.height)).toBeTruthy();
  const svgBox = await page.locator("svg[role=img]").boundingBox();
  for (const name of ["Ipanema", "Conceição de Jacareí", "Praia do Araçá"]) {
    const markerBox = await page.locator(`svg g[role="button"][aria-label^="${name}"]`).boundingBox();
    expect(markerBox && svgBox && markerBox.x >= svgBox.x - 1 && markerBox.x + markerBox.width <= svgBox.x + svgBox.width + 1 && markerBox.y >= svgBox.y - 1 && markerBox.y + markerBox.height <= svgBox.y + svgBox.height + 1).toBeTruthy();
  }
  // Marker click selects point and popup.
  await page.locator('svg g[role="button"][aria-label^="Conceição de Jacareí"]').click();
  await expect(page.locator("div[role=status]").filter({ hasText: "Mangaratiba" })).toBeVisible();

  // Extra bag priced live, no Buscar needed, persisted in URL.
  await page.getByLabel("Bagagem extra").fill("1");
  await expect(total).toHaveText(/R\$\s?510/);
  await expect(page).toHaveURL(/bags=1/);

  // Invalid passengers disables Reservar and total.
  await page.getByLabel("Passageiros").fill("5");
  await expect(page.getByText(/acima dos lugares/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Reservar agora" }).first()).toBeDisabled();
  await expect(total).toHaveText("—");
  await page.getByLabel("Passageiros").fill("2");
  await expect(page.getByRole("button", { name: "Reservar agora" }).first()).toBeEnabled();

  // Past date disables Reservar and total.
  await page.getByLabel("Data").fill("2020-01-01");
  await expect(page.getByText(/a partir de hoje/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Reservar agora" }).first()).toBeDisabled();
  await expect(total).toHaveText("—");
  await page.getByLabel("Data").fill("2027-06-12");

  // Waitlist live, no payment today, no Buscar click.
  await page.getByLabel("Horário").selectOption("14:00");
  await expect(page.getByText(/Nada a pagar hoje/)).toBeVisible();
  await expect(page.getByText(/Sinal de 50%/)).toHaveCount(0);
  await expect(page).toHaveURL(/time=14%3A00/);

  // Copy link verified clipboard, reload preserves selection including bags.
  await page.getByRole("button", { name: "Copiar link" }).click();
  await expect(page.getByRole("button", { name: /Link copiado/ })).toBeVisible();
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  expect(clip).toContain("time=14%3A00");
  expect(clip).toContain("bags=1");
  await page.reload();
  await expect(page.getByLabel("Horário")).toHaveValue("14:00");
  await expect(page.getByLabel("Bagagem extra")).toHaveValue("1");

  // Language switch preserves selection, translates currency and date.
  await page.getByRole("button", { name: /Idioma/ }).click();
  await page.getByRole("menuitem", { name: /English/ }).click();
  await expect(page).toHaveURL(/\/en\/prototype\/booking\?.*bags=1/);
  await expect(page.getByLabel("From")).toHaveValue("ipanema");
  await expect(total).toHaveText(/R\$510/);
  await expect(page.getByText(/Jun 12, 2027/).first()).toBeVisible();
  await page.getByRole("button", { name: /Idioma|Language/ }).click();
  await page.getByRole("menuitem", { name: /Português/ }).click();
  await expect(page.locator("#from:visible")).toHaveValue("ipanema");

  // B: time cards only, no duplicate time dropdown.
  await page.getByRole("navigation", { name: "Variants" }).getByRole("button", { name: "B" }).click();
  await expect(page.locator("#time:visible")).toHaveCount(0);
  await page.getByRole("button", { name: /07:00/ }).click();
  await expect(page.getByText(/Sinal de 50%/)).toBeVisible();

  // C: functional steps gate fields and advance.
  await page.getByRole("navigation", { name: "Variants" }).getByRole("button", { name: "C" }).click();
  await expect(page.getByLabel("De onde")).toBeVisible();
  await expect(page.locator("#date:visible")).toHaveCount(0);
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.getByLabel("Data")).toBeVisible();
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.getByText(/revisar e reservar/i).first()).toBeVisible();
  await page.getByRole("button", { name: "Voltar" }).click();
  await expect(page.getByLabel("Data")).toBeVisible();
  await page.getByRole("navigation", { name: "Variants" }).getByRole("button", { name: "A" }).click();

  // Galeão flight field, surcharge, complete address.
  await page.getByLabel("De onde").selectOption("galeao");
  await expect(page.getByLabel("Número do voo")).toBeVisible();
  await expect(page.getByRole("button", { name: /Terminal 2, Ilha do Governador/ }).first()).toBeVisible();
  await expect(total).toHaveText(/R\$\s?590/);
});
