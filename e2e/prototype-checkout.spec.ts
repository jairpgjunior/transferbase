import { test, expect, noHorizontalOverflow } from "./fixtures";

const brlToCents = (s: string) =>
  Math.round(parseFloat(s.replace(/[^\d,]/g, "").replace(",", ".")) * 100);

test("checkout A: total completo ao vivo, depósito, Pix pendente, expirado, confirmado e recibo", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/prototype/checkout?variant=a");
  await expect(page.getByRole("heading", { name: /Rio de Janeiro/ })).toBeVisible();
  await expect(page.getByText(/disponibilidade para a conta do operador no Brasil ainda precisa de validação/)).toBeVisible();
  await expect(page.locator("body")).not.toContainText("—");

  // Default: 2 adultos 480 + criança com lugar 120 + colo 0 + mala 30
  // + taxa turística 3x12 + Galeão 3x40 = 786. Depósito 393, resto 393.
  await expect(page.getByTestId("checkout-total")).toHaveText(/786,00/);
  await expect(page.getByTestId("due-now")).toHaveText(/393,00/);
  await expect(page.getByTestId("rest")).toHaveText(/393,00/);
  await expect(page.getByText(/vence até 48 horas antes/)).toBeVisible();
  const lines = await page.getByTestId("breakdown").locator("li").allInnerTexts();
  const sum = lines.reduce((a, l) => a + brlToCents(l.split("\n").pop() ?? l), 0);
  expect(sum).toBe(78600);

  // Recalcula ao vivo: sem Galeão cai 120, mala extra sobe 30.
  await page.getByLabel(/Embarque no aeroporto do Galeão/).uncheck();
  await expect(page.getByTestId("checkout-total")).toHaveText(/666,00/);
  await page.getByRole("button", { name: "Aumentar Mala extra de 23 kg" }).click();
  await expect(page.getByTestId("checkout-total")).toHaveText(/696,00/);
  await expect(page.getByTestId("due-now")).toHaveText(/348,00/);

  // Total agora zera o resto. Voltar ao depósito restaura.
  await page.getByLabel(/Total agora/).check();
  await expect(page.getByTestId("due-now")).toHaveText(/696,00/);
  await expect(page.getByTestId("rest")).toHaveText(/0,00/);
  await page.getByLabel(/Depósito de 50% agora/).check();
  await expect(page.getByTestId("due-now")).toHaveText(/348,00/);

  // Pix pendente com QR, expiração e copiar com feedback.
  await page.getByRole("button", { name: /Gerar código Pix/ }).click();
  await expect(page.getByTestId("pix-pending")).toBeVisible();
  await expect(page.getByRole("img", { name: "QR Code Pix simulado" })).toBeVisible();
  await expect(page.getByTestId("pix-countdown")).toHaveText(/1[45]:\d{2}/);
  await page.getByRole("button", { name: "Copiar código Pix" }).click();
  await expect(page.getByRole("button", { name: "Código Pix copiado" })).toBeVisible();

  // Mudar valor invalida o código gerado.
  await page.getByRole("button", { name: "Aumentar Mala extra de 23 kg" }).click();
  await expect(page.getByText(/Os valores mudaram/)).toBeVisible();
  await expect(page.getByTestId("checkout-total")).toHaveText(/726,00/);
  await page.getByRole("button", { name: /Gerar código Pix/ }).click();

  // Expirado gera novo código. Confirmado mostra recibo e próximos passos.
  await page.getByRole("button", { name: "Simular expiração" }).click();
  await expect(page.getByTestId("pix-expired")).toBeVisible();
  await expect(page.getByText(/Nenhum valor foi cobrado/)).toBeVisible();
  await page.getByRole("button", { name: "Gerar novo código Pix" }).click();
  await expect(page.getByTestId("pix-pending")).toBeVisible();
  await page.getByRole("button", { name: "Simular pagamento confirmado" }).click();
  await expect(page.getByTestId("receipt")).toBeVisible();
  await expect(page.getByTestId("receipt-paid")).toHaveText(/363,00/);
  await expect(page.getByTestId("receipt-rest")).toHaveText(/363,00/);
  await expect(page.getByText(/Próximos passos/)).toBeVisible();
  await page.getByRole("button", { name: "Copiar código da reserva" }).click();
  await expect(page.getByRole("button", { name: "Código copiado" })).toBeVisible();
});

test("checkout B: passos, cartão recusado sem cobrança e aprovação com recibo", async ({ page }) => {
  await page.goto("/prototype/checkout?variant=b");
  await expect(page.getByText("1. Passageiros e extras")).toBeVisible();
  await page.getByRole("button", { name: /Continuar\. Total até aqui/ }).click();
  await expect(page.getByTestId("checkout-total")).toHaveText(/786,00/);
  await page.getByRole("button", { name: /Revisado\. Ir para o pagamento/ }).click();
  await page.getByRole("tab", { name: "Cartão" }).click();

  // Validação de campos vazios.
  await page.getByRole("button", { name: /Pagar .* com cartão/ }).click();
  await expect(page.getByTestId("card-message")).toContainText(/número do cartão/);

  // Cartão de recusa: erro claro, sem cobrança, saída para Pix.
  await page.getByLabel("Número do cartão").fill("4000000000000002");
  await page.getByLabel("Validade").fill("1228");
  await page.getByLabel("Código de segurança").fill("123");
  await page.getByLabel("Nome no cartão").fill("JAIR TESTE");
  await page.getByRole("button", { name: /Pagar .* com cartão/ }).click();
  await expect(page.getByTestId("card-message")).toContainText(/recusado pelo banco/);
  await expect(page.getByTestId("card-message")).toContainText(/Nenhum valor foi cobrado/);

  // Cartão aprovado fecha com recibo do depósito.
  await page.getByLabel("Número do cartão").fill("4242424242424242");
  await page.getByRole("button", { name: /Pagar .* com cartão/ }).click();
  await expect(page.getByTestId("receipt")).toBeVisible();
  await expect(page.getByTestId("receipt-paid")).toHaveText(/393,00/);
});

test("checkout C: resumo fixo, barra mobile, switcher sem sobrepor CTA, alvos de 44px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/prototype/checkout?variant=c");
  await expect(page.getByTestId("breakdown")).toBeVisible();
  expect(await noHorizontalOverflow(page)).toBeTruthy();

  // Barra fixa mobile leva ao pagamento e não cobre o switcher.
  const bar = page.getByRole("button", { name: "Ir para o pagamento" });
  await expect(bar).toBeVisible();
  const barBox = await bar.boundingBox();
  const navBox = await page.getByRole("navigation", { name: "Variantes do protótipo" }).boundingBox();
  expect(barBox && navBox && barBox.y + barBox.height <= navBox.y).toBeTruthy();
  await bar.click();
  await expect(page.getByRole("button", { name: /Gerar código Pix/ })).toBeInViewport();

  // No fim da página o CTA fica acima do switcher.
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const ctaBox = await page.getByRole("button", { name: /Gerar código Pix/ }).boundingBox();
  const navBox2 = await page.getByRole("navigation", { name: "Variantes do protótipo" }).boundingBox();
  expect(ctaBox && navBox2 && ctaBox.y + ctaBox.height <= navBox2.y + 1).toBeTruthy();

  // Alvos de toque de botões e links visíveis com pelo menos 44px de altura.
  const small = await page.evaluate(() =>
    [...document.querySelectorAll("button, a")]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && r.height < 44;
      })
      .map((el) => el.textContent?.trim().slice(0, 40)),
  );
  expect(small).toEqual([]);

  // Troca de variante pelo switcher do fundo.
  await page.getByRole("link", { name: "B. Passos" }).click();
  await expect(page).toHaveURL(/variant=b/);
  await expect(page.getByText("1. Passageiros e extras")).toBeVisible();
});
