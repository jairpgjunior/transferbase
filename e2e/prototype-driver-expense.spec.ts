import { test, expect, noHorizontalOverflow } from "./fixtures";
import type { Page, TestInfo } from "@playwright/test";

/**
 * Prototype E, issue #17. Full local flow, no Supabase or storage.
 * Photo upload uses an in-memory PNG fixture, preview stays in the browser.
 */
const PNG_1X1 = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAwMCAO+ip1sAAAAASUVORK5CYII=",
  "base64",
);

async function uploadReceipt(page: Page) {
  await page.getByTestId("foto-recibo").setInputFiles({
    name: "recibo-posto.png",
    mimeType: "image/png",
    buffer: PNG_1X1,
  });
  await expect(page.getByAltText("Prévia da foto do recibo")).toBeVisible();
  await expect(page.getByText(/Foto pronta: recibo-posto\.png/)).toBeVisible();
}

async function shot(page: Page, testInfo: TestInfo, name: string) {
  if (process.env.QA_SCREENSHOTS !== "1") return;
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({
    path: `docs/qa/2027-01-02-proto-driver-expense/${testInfo.project.name}-${name}.png`,
    fullPage: false,
  });
}

test("A formulário único. Validação, enviar, editar, aprovar, pagar, rejeitar e reenviar", async ({ page }, testInfo) => {
  await page.goto("/prototype/driver-expense?variant=a");
  await expect(page.getByRole("heading", { name: "Despesas de combustível" })).toBeVisible();
  await expect(page.getByText(/Só foto do recibo e valor são obrigatórios/)).toBeVisible();
  await expect(page.getByTestId("total-em-divida")).toHaveText(/632,40/);
  await expect(page.getByTestId("total-pago")).toHaveText(/410,00/);
  await shot(page, testInfo, "a-formulario");

  // Sem foto e sem valor não envia.
  await page.getByRole("button", { name: "Enviar despesa" }).click();
  await expect(page.getByText(/Adicione a foto do recibo/)).toBeVisible();
  await expect(page.getByText(/Informe o valor do recibo/)).toBeVisible();

  // Tipo inválido é recusado com mensagem clara.
  await page.getByTestId("foto-recibo").setInputFiles({
    name: "recibo.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("não é foto"),
  });
  await expect(page.getByText(/Formato não aceito/)).toBeVisible();

  await uploadReceipt(page);

  // Valor zero não passa. Litros, posto e viatura ficam vazios de propósito.
  await page.getByLabel(/Valor do recibo/).fill("0");
  await page.getByRole("button", { name: "Enviar despesa" }).click();
  await expect(page.getByText(/maior que zero/)).toBeVisible();
  await page.getByLabel(/Valor do recibo/).fill("180,50");
  await page.getByRole("button", { name: "Enviar despesa" }).click();
  await expect(page.getByText(/Despesa registrada\. O operador vai revisar/)).toBeVisible();
  await expect(page.getByTestId("total-em-divida")).toHaveText(/812,90/);

  // Editar só enquanto registrada.
  await page.getByRole("button", { name: /Editar despesa de R\$\s180,50/ }).click();
  await page.getByLabel(/Valor do recibo/).fill("200,00");
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await expect(page.getByText(/Alterações salvas\. Status: registrada/)).toBeVisible();
  await expect(page.getByTestId("total-em-divida")).toHaveText(/832,40/);

  // Operador aprova e marca como paga com método e data.
  await page.getByRole("button", { name: "Sou o operador" }).click();
  await page.getByRole("button", { name: /Aprovar despesa de R\$\s200,00/ }).click();
  await expect(page.getByText(/aprovada\. Falta marcar o pagamento/)).toBeVisible();
  await page.getByRole("button", { name: /Marcar como paga a despesa de R\$\s200,00/ }).click();
  await page.getByLabel("Método de pagamento").selectOption("Pix");
  await page.getByLabel("Data do pagamento").fill("2027-01-02");
  await page.getByRole("button", { name: "Confirmar pagamento" }).click();
  await expect(page.getByText(/marcada como paga via Pix/)).toBeVisible();
  await expect(page.getByTestId("total-pago")).toHaveText(/610,00/);
  await expect(page.getByTestId("total-em-divida")).toHaveText(/632,40/);
  await shot(page, testInfo, "a-operador");

  // Rejeitar exige motivo.
  await page.getByRole("button", { name: /Rejeitar despesa de R\$\s342,90/ }).click();
  await page.getByRole("button", { name: "Confirmar rejeição" }).click();
  await expect(page.getByText(/Escreva o motivo da rejeição/)).toBeVisible();
  await page.getByLabel(/Motivo da rejeição/).fill("Valor não confere com a foto do recibo.");
  await page.getByRole("button", { name: "Confirmar rejeição" }).click();
  await expect(page.getByText(/rejeitada\. O motorista vê o motivo/)).toBeVisible();

  // Motorista corrige a rejeitada e reenvia. Aprovada e paga não editam.
  await page.getByRole("button", { name: "Sou o motorista" }).click();
  await expect(page.getByText(/Motivo da rejeição: Valor não confere/)).toBeVisible();
  await expect(page.getByText("Aprovada pelo operador. Não pode mais editar.")).toBeVisible();
  await expect(page.getByText("Paga. Não pode mais editar.").first()).toBeVisible();
  await page.getByRole("button", { name: /Corrigir despesa de R\$\s342,90/ }).click();
  await expect(page.getByRole("heading", { name: "Corrigir despesa rejeitada" })).toBeVisible();
  await page.getByLabel(/Valor do recibo/).fill("340,00");
  await page.getByRole("button", { name: "Corrigir e reenviar" }).click();
  await expect(page.getByText(/corrigida e reenviada\. Status: registrada/)).toBeVisible();
});

test("B passos com foto primeiro e revisão antes de enviar", async ({ page }, testInfo) => {
  await page.goto("/prototype/driver-expense?variant=b");
  await expect(page.getByText("1. Foto")).toBeVisible();
  await expect(page.getByLabel(/Valor do recibo/)).toHaveCount(0);
  await shot(page, testInfo, "b-passos");

  await page.getByRole("button", { name: /Continuar/ }).click();
  await expect(page.getByText(/Adicione a foto do recibo para continuar/)).toBeVisible();
  await uploadReceipt(page);
  await page.getByRole("button", { name: /Continuar/ }).click();

  await page.getByRole("button", { name: /Continuar/ }).click();
  await expect(page.getByText(/valor maior que zero para continuar/)).toBeVisible();
  await page.getByLabel(/Valor do recibo/).fill("150,00");
  await page.getByLabel(/Litros/).fill("25,5");
  await page.getByRole("button", { name: /Continuar/ }).click();

  await expect(page.getByText("3. Revisar")).toBeVisible();
  await expect(page.getByText(/Ao enviar, o status fica registrada/)).toBeVisible();
  await page.getByRole("button", { name: "Enviar despesa" }).click();
  await expect(page.getByText(/Despesa registrada/)).toBeVisible();
  await expect(page.getByTestId("total-em-divida")).toHaveText(/782,40/);
});

test("C lista e detalhe. Nova despesa pelo detalhe", async ({ page }, testInfo) => {
  await page.goto("/prototype/driver-expense?variant=c");
  await expect(page.getByRole("heading", { name: "Despesas", exact: true })).toBeVisible();
  await shot(page, testInfo, "c-lista-detalhe");

  await page.getByRole("button", { name: /Ver despesa de R\$\s410,00, Paga/ }).click();
  await expect(page.getByText("Pix em 31/12/2026", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /Ver despesa de R\$\s198,75, Rejeitada/ }).click();
  await expect(page.getByText(/Foto borrada/)).toBeVisible();

  await page.getByRole("button", { name: "Nova despesa" }).click();
  await uploadReceipt(page);
  await page.getByLabel(/Valor do recibo/).fill("99,90");
  await page.getByRole("button", { name: "Enviar despesa" }).click();
  await expect(page.getByText(/Despesa registrada/)).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Ver despesa de R\$\s99,90, Registrada/ }),
  ).toBeVisible();

  // Switcher muda a variante e a URL.
  await page.getByRole("button", { name: "Variante A. Formulário" }).click();
  await expect(page).toHaveURL(/variant=a/);
  await expect(page.getByRole("heading", { name: "Nova despesa de combustível" })).toBeVisible();
});

test("mobile 390. Alvos de 44px, sem overflow, switcher sem cobrir o CTA", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/prototype/driver-expense?variant=a");
  await expect(page.getByRole("heading", { name: "Despesas de combustível" })).toBeVisible();
  expect(await noHorizontalOverflow(page)).toBe(true);

  const small = await page.evaluate(() =>
    [...document.querySelectorAll('button,select,input:not([type=file]),a,label[for="foto-recibo"]')]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        const st = getComputedStyle(el);
        return r.width > 0 && r.height > 0 && st.visibility !== "hidden" && (r.height < 44 || r.width < 44);
      })
      .map(
        (el) =>
          `${el.tagName}:${el.getAttribute("aria-label") || el.textContent?.trim().slice(0, 30)}:${Math.round(el.getBoundingClientRect().width)}x${Math.round(el.getBoundingClientRect().height)}`,
      ),
  );
  expect(small).toEqual([]);

  const cta = page.getByRole("button", { name: "Enviar despesa" });
  await cta.scrollIntoViewIfNeeded();
  const overlap = await page.evaluate(() => {
    const sw = document.querySelector('[data-testid="variant-switcher"]')!.getBoundingClientRect();
    const btn = [...document.querySelectorAll("button")].find(
      (b) => b.textContent?.trim() === "Enviar despesa",
    )!.getBoundingClientRect();
    return !(sw.right < btn.left || sw.left > btn.right || sw.bottom < btn.top || sw.top > btn.bottom);
  });
  expect(overlap).toBe(false);
  await expect(cta).toBeVisible();
});
