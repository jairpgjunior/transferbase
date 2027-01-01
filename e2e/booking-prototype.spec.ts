import { test, expect } from "./fixtures";
test("booking A B C bottom nav, map points, validation, waitlist, share URL", async ({page, context})=>{
  await context.grantPermissions(["clipboard-read","clipboard-write"]);
  await page.goto("/prototype/booking?from=ipanema&to=araca&date=2027-06-12&time=10:30&pax=2");
  await expect(page.getByText(/\{origin\}|\{destination\}|Em breve|Coming soon/)).toHaveCount(0);
  await expect(page.getByLabel("De onde")).toHaveValue("ipanema");
  await expect(page.getByLabel("Para onde")).toHaveValue("araca");
  await expect(page.getByText(/R\$\s?480/).first()).toBeVisible();
  // map: click point in list highlights and popup shows
  await page.getByRole("button",{name:/Vila do Abraão|Praia do Araçá/}).first().click();
  await expect(page.locator("p[role=status]").filter({hasText:"Araçá"})).toBeVisible();
  // click marker selects point
  await page.getByRole("button",{name:/Conceição de Jacareí/}).first().click();
  await expect(page.locator("p[role=status]").filter({hasText:"Conceição"})).toBeVisible();
  // validation capacity: 10:30 has 3 seats
  await page.getByLabel("Passageiros").fill("5");
  await expect(page.getByText(/acima dos lugares/)).toBeVisible();
  await page.getByLabel("Passageiros").fill("2");
  // past date
  await page.getByLabel("Data").fill("2020-01-01");
  await expect(page.getByText(/a partir de hoje/)).toBeVisible();
  await page.getByLabel("Data").fill("2027-06-12");
  // waitlist no payment today
  await page.getByLabel("Horário").selectOption("14:00");
  await page.getByRole("button",{name:"Buscar",exact:true}).click();
  await expect(page.getByText(/Nada a pagar hoje/)).toBeVisible();
  await expect(page.getByText(/Sinal de 50%/)).toHaveCount(0);
  // copy link verified clipboard + reload preserve
  await page.getByRole("button",{name:"Copiar link"}).click();
  await expect(page.getByRole("button",{name:/Link copiado/})).toBeVisible();
  const clip=await page.evaluate(()=>navigator.clipboard.readText());
  expect(clip).toContain("time=14%3A00");
  await page.reload();
  await expect(page.getByLabel("Horário")).toHaveValue("14:00");
  // variants bottom navigation
  await page.getByRole("navigation",{name:"Variants"}).getByRole("button",{name:"B"}).click();
  await expect(page.getByRole("button",{name:/07:00/})).toBeVisible();
  await page.getByRole("navigation",{name:"Variants"}).getByRole("button",{name:"C"}).click();
  await expect(page.getByRole("button",{name:/1\. De onde/})).toBeVisible();
  await page.getByRole("navigation",{name:"Variants"}).getByRole("button",{name:"A"}).click();
  // Galeão flight field + surcharge note
  await page.getByLabel("De onde").selectOption("galeao");
  await expect(page.getByLabel("Número do voo")).toBeVisible();
  await expect(page.getByText(/acréscimo de R\$ 40/).first()).toBeVisible();
});
