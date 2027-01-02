import { test, expect, noHorizontalOverflow } from "./fixtures";

test("admin prototype A B C. Capacidade, passageiros, vendas e payment link", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/prototype/admin?variant=a");

  // Fixture rotulado, sem promessa, sem travessão visível.
  await expect(page.getByText(/Protótipo\. Dados de exemplo/)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Operação e capacidade" })).toBeVisible();
  const bodyText = await page.locator("main").innerText();
  expect(bodyText).not.toContain("—");
  expect(bodyText.toLowerCase()).not.toContain("pickup");

  // Métricas calculadas das fixtures de hoje: 34 lugares vendidos x R$ 240.
  await expect(page.getByText("Receita de hoje")).toBeVisible();
  await expect(page.getByText("R$ 8.160").first()).toBeVisible();
  await expect(page.getByText("Ocupação de hoje")).toBeVisible();
  await expect(page.getByText("77%").first()).toBeVisible();

  // A: cartões com capacidade por veículo e alertas.
  await expect(page.getByText("12 de 14 lugares vendidos").first()).toBeVisible();
  await expect(page.getByText(/Quase lotado/).first()).toBeVisible();
  await expect(page.getByText(/Lotado/).first()).toBeVisible();
  await expect(page.getByText(/Lista de espera: 5 pessoas/).first()).toBeVisible();

  // Detalhe com passageiros por ponto de embarque.
  await expect(page.getByRole("heading", { name: "Passageiros por ponto de embarque" })).toBeVisible();
  await expect(page.getByText(/Ana Beatriz/)).toBeVisible();
  await expect(page.getByText(/Pagamento pendente/).first()).toBeVisible();

  // Amanhã troca as saídas.
  await page.getByRole("tab", { name: "Amanhã" }).click();
  await expect(page.getByText("15 de 16 lugares vendidos").first()).toBeVisible();
  await page.getByRole("tab", { name: "Hoje" }).click();
  await expect(page.getByText("12 de 14 lugares vendidos").first()).toBeVisible();

  // Fechar vendas e reabrir, com feedback.
  await page.getByRole("button", { name: "Fechar vendas" }).first().click();
  await expect(page.getByText(/Vendas fechadas na saída das 07:00/)).toBeVisible();
  await page.getByRole("button", { name: "Reabrir vendas" }).first().click();
  await expect(page.getByText(/Vendas reabertas na saída das 07:00/)).toBeVisible();

  // Payment link inválido não gera.
  await page.getByLabel("Valor em reais").fill("0");
  await page.getByRole("button", { name: "Gerar link de pagamento" }).click();
  await expect(page.getByText(/valor maior que zero/)).toBeVisible();

  // Gerar link válido, copiar com feedback e clipboard real.
  await page.getByLabel("Valor em reais").fill("960");
  await page.getByLabel("Descrição do link").fill("Reserva por WhatsApp. 4 pessoas");
  await page.getByLabel("Expiração do link").selectOption("72 horas");
  await page.getByRole("button", { name: "Gerar link de pagamento" }).click();
  await expect(page.getByText(/Link de pagamento criado\. R\$ 960/)).toBeVisible();
  await expect(page.getByText(/expira em 72 horas/).first()).toBeVisible();
  await page.getByRole("button", { name: "Copiar link" }).first().click();
  await expect(page.getByRole("button", { name: "Link copiado" })).toBeVisible();
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  expect(clip).toContain("transferbase.app/p/prototipo-");

  // Estados pago, pendente e expirado. Simular pagamento marca pago.
  await expect(page.getByText("Expirado").first()).toBeVisible();
  await page.getByRole("button", { name: "Simular pagamento recebido" }).first().click();
  await expect(page.getByText(/Pagamento confirmado no protótipo\. R\$ 960/)).toBeVisible();

  // B: tabela operacional.
  await page.getByRole("navigation", { name: "Variants" }).getByRole("button", { name: "B" }).click();
  await expect(page).toHaveURL(/variant=b/);
  await expect(page.getByText("Operação do dia em tabela")).toBeVisible();
  await expect(page.getByLabel("Tabela operacional de saídas")).toBeVisible();
  await page.getByRole("button", { name: "Abrir lista de espera" }).first().click();
  await expect(page.getByText(/Lista de espera aberta na saída/)).toBeVisible();

  // C: linha do tempo do dia, detalhe continua acessível.
  await page.getByRole("navigation", { name: "Variants" }).getByRole("button", { name: "C" }).click();
  await expect(page).toHaveURL(/variant=c/);
  await expect(page.getByText("Linha do tempo do dia")).toBeVisible();
  await expect(page.getByLabel("Saídas em linha do tempo")).toBeVisible();
  await page.getByRole("button", { name: "Ver passageiros" }).nth(1).click();
  await expect(page.getByText(/Família Costa/)).toBeVisible();

  // Volta para A pelo switcher do fundo.
  await page.getByRole("navigation", { name: "Variants" }).getByRole("button", { name: "A" }).click();
  await expect(page).toHaveURL(/variant=a/);
  await expect(page.getByText("Receita de hoje")).toBeVisible();
});

test("admin prototype mobile 390. Sem overflow, alvos 44px, switcher sem cobrir CTA", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const variant of ["a", "b", "c"]) {
    await page.goto(`/prototype/admin?variant=${variant}`);
    await expect(page.getByRole("heading", { name: "Operação e capacidade" })).toBeVisible();
    expect(await noHorizontalOverflow(page)).toBe(true);
    const small = await page.evaluate(() => [...document.querySelectorAll("button,select,input,a")]
      .filter((el) => { const r = el.getBoundingClientRect(); const st = getComputedStyle(el);
        return r.width > 0 && r.height > 0 && st.visibility !== "hidden" && (r.height < 44 || r.width < 44); })
      .map((el) => `${el.tagName}:${el.getAttribute("aria-label") || el.textContent?.trim().slice(0, 30)}:${Math.round(el.getBoundingClientRect().width)}x${Math.round(el.getBoundingClientRect().height)}`));
    expect(small).toEqual([]);
  }
  // CTA principal clicável de verdade no mobile, sem o switcher por cima.
  await page.goto("/prototype/admin?variant=a");
  const cta = page.getByRole("button", { name: "Gerar link de pagamento" });
  await cta.scrollIntoViewIfNeeded();
  const hit = await cta.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return top === el || el.contains(top);
  });
  expect(hit).toBe(true);
  await cta.click();
  await expect(page.getByText(/Link de pagamento criado/)).toBeVisible();
});
