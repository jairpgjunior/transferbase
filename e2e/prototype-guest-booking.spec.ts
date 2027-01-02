import { test, expect, noHorizontalOverflow } from "./fixtures";

const URL = "/prototype/guest-booking";

test("variante A. guest booking, link de gestão, alterar, cancelar com política", async ({ page }) => {
  await page.goto(`${URL}?variant=a`);
  await expect(page.getByRole("heading", { name: /Reservar sem conta/ })).toBeVisible();
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByLabel("E-mail para o link de gestão").fill("maria@exemplo.com.br");
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.getByText(/Alteração grátis até 24h|Grátis até 24h/)).toBeVisible();
  await page.getByRole("button", { name: /Confirmar reserva/ }).click();
  await expect(page.getByText("Reserva confirmada como convidado")).toBeVisible();
  await expect(page.getByText(/E-mail simulado enviado/)).toBeVisible();
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByRole("button", { name: "Copiar link de gestão" }).click();
  await expect(page.getByText("Link copiado.")).toBeVisible();
  await page.getByRole("button", { name: "Abrir gestão pelo link" }).click();
  await expect(page.getByText("Gestão pelo link do e-mail")).toBeVisible();
  await page.getByLabel("Novo horário").selectOption("1330");
  await page.getByRole("button", { name: "Salvar alteração" }).click();
  await expect(page.getByText(/Reserva alterada sem taxa/)).toBeVisible();
  await page.getByLabel("Simular tempo até a saída").selectOption("2a24");
  await expect(page.getByText(/taxa de R\$ 25/)).toBeVisible();
  await page.getByRole("button", { name: "Cancelar reserva" }).click();
  await expect(page.getByText(/Reembolso de 50%/)).toBeVisible();
  await page.getByRole("button", { name: /Sim, cancelar/ }).click();
  await expect(page.getByText("Reserva cancelada.")).toBeVisible();
  expect(await noHorizontalOverflow(page)).toBe(true);
});

test("variante B. waitlist lotado, vaga abre e expira, depois aceita", async ({ page }) => {
  await page.goto(`${URL}?variant=b`);
  await page.getByLabel(/10:00/).click();
  await page.getByRole("button", { name: /Entrar na lista de espera/ }).first().click();
  await expect(page.getByRole("heading", { name: /Lista de espera/ })).toBeVisible();
  await page.getByRole("button", { name: "Entrar na lista de espera", exact: true }).click();
  await expect(page.getByText(/número 2 da fila/)).toBeVisible();
  await page.getByRole("button", { name: "Simular vaga abrindo" }).click();
  await expect(page.getByText("Abriu vaga nas 10:00.")).toBeVisible();
  await page.getByRole("button", { name: "Simular prazo vencido" }).click();
  await expect(page.getByText(/Prazo vencido/)).toBeVisible();
  await page.getByRole("button", { name: "Simular nova vaga" }).click();
  await page.getByRole("button", { name: "Aceitar vaga das 10:00" }).click();
  await expect(page.getByText("Reserva confirmada como convidado")).toBeVisible();
  expect(await noHorizontalOverflow(page)).toBe(true);
});

test("variante C. claim liga reserva e waitlist à conta, link expirado e inválido", async ({ page }) => {
  await page.goto(`${URL}?variant=c`);
  await expect(page.getByText(/Olá. Para Ilha Grande/)).toBeVisible();
  await page.getByRole("button", { name: /Confirmar reserva/ }).click();
  await page.getByRole("button", { name: "Abrir gestão pelo link" }).click();
  await page.getByRole("button", { name: "Simular link expirado" }).click();
  await expect(page.getByRole("heading", { name: /link de gestão venceu/ })).toBeVisible();
  await page.getByRole("button", { name: "Enviar link novo por e-mail" }).click();
  await expect(page.getByText(/Link novo simulado enviado/)).toBeVisible();
  await page.getByRole("button", { name: "Voltar com link válido" }).click();
  await page.getByRole("button", { name: "Simular link inválido" }).click();
  await expect(page.getByRole("heading", { name: /Não reconhecemos/ })).toBeVisible();
  await page.getByRole("button", { name: "Entrar na conta" }).click();
  await expect(page.getByText(/nunca só pelo e-mail/)).toBeVisible();
  await page.getByRole("button", { name: /Entrar com Google e ligar/ }).click();
  await expect(page.getByRole("heading", { name: "Minhas reservas" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Minhas listas de espera" })).toBeVisible();
  expect(await noHorizontalOverflow(page)).toBe(true);
});

test("switcher A B C no fundo, alvos de toque e sem overflow", async ({ page }) => {
  await page.goto(`${URL}?variant=a`);
  for (const [name, v] of [["B. Página única", "b"], ["C. Linha do tempo", "c"], ["A. Etapas", "a"]] as const) {
    await page.getByRole("button", { name }).click();
    await expect(page).toHaveURL(new RegExp(`variant=${v}`));
  }
  const small = await page.evaluate(() =>
    [...document.querySelectorAll("button, select, input")].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.height < 44 && (el as HTMLInputElement).type !== "radio";
    }).length,
  );
  expect(small).toBe(0);
  expect(await noHorizontalOverflow(page)).toBe(true);
});
