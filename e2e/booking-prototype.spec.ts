import { test, expect } from "./fixtures";
test("booking prototype variants, search, waitlist, no placeholders", async ({page})=>{
  await page.goto("/prototype/booking");
  await expect(page.getByText(/\{origin\}|\{destination\}/)).toHaveCount(0);
  await page.getByRole("button",{name:"Buscar"}).click();
  await expect(page.getByText(/R\$ 480/)).toBeVisible();
  await page.getByRole("button",{name:"Variante B"}).click();
  await page.getByRole("button",{name:/14:00/}).click();
  await expect(page.getByText(/Lista de espera/).first()).toBeVisible();
  await page.getByRole("button",{name:"Variante C"}).click();
  await expect(page.getByText("1. De onde")).toBeVisible();
});
