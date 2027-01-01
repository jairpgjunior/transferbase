import { test, expect } from "./fixtures";
test("booking variant A operator points map waitlist copy feedback", async ({page, context})=>{
  await context.grantPermissions(["clipboard-read","clipboard-write"]);
  await page.goto("/prototype/booking");
  await expect(page.getByText(/\{origin\}|\{destination\}|Variante B|Variante C/)).toHaveCount(0);
  await expect(page.getByLabel("De onde")).toHaveValue("copacabana");
  await page.getByLabel("De onde").selectOption("ipanema");
  await expect(page.locator("li strong",{hasText:"Ipanema"})).toBeVisible();
  await expect(page.getByTitle("Rota e pontos")).toBeVisible();
  await expect(page.getByText(/Conceição de Jacareí/)).toBeVisible();
  await expect(page.getByText(/R\$ 480/)).toBeVisible();
  await page.getByLabel("Horário").selectOption("14:00");
  await expect(page.locator("aside").getByText(/Lista de espera/).first()).toBeVisible();
  await expect(page.getByText(/13:00 a 14:30/)).toBeVisible();
  await page.getByRole("button",{name:"Copiar link"}).click();
  await expect(page.getByRole("button",{name:/Link copiado/})).toBeVisible();
});
