import { test, expect, noHorizontalOverflow } from "./fixtures";
import type { Page } from "@playwright/test";

async function fullFlow(page: Page, variant: "a" | "b" | "c") {
  await page.goto(`/prototype/operator-draft?variant=${variant}`);
  await expect(page.getByRole("heading", { name: /Draft do operador/ })).toBeVisible();
  expect(await noHorizontalOverflow(page)).toBe(true);

  // Onboarding manual (import também preenche, mas testamos digitar).
  await page.getByLabel("Nome do operador").fill("Ilha Grande Transfers (exemplo)");
  await page.getByLabel("E-mail do operador").fill("operador@exemplo.com.br");
  if (variant === "a") await page.getByRole("button", { name: "Próximo passo" }).click();

  // JSON inválido mostra erro e não importa.
  await page.getByLabel("JSON do draft").fill("{quebrado");
  await page.getByRole("button", { name: "Importar draft" }).click();
  await expect(page.getByText(/JSON inválido\. Confira/)).toBeVisible();

  // Exemplo válido importa e avança para revisão.
  await page.getByRole("button", { name: "Usar exemplo Rio e Ilha Grande" }).click();
  await page.getByRole("button", { name: "Importar draft" }).click();
  await expect(page.getByText(/Copacabana, Rio de Janeiro/).first()).toBeVisible();

  // Corrigir preço reflete no preview do cliente.
  await page.getByLabel("Preço da rota 1 (R$)").fill("195");

  if (variant === "a") await page.getByRole("button", { name: "Próximo passo" }).click();
  await page.getByRole("button", { name: "Gerar preview privado" }).click();
  await expect(page.getByLabel("Link privado do preview")).toHaveValue(/preview=pv_/);
  await page.getByRole("button", { name: "Copiar link privado" }).click();
  await expect(page.getByRole("button", { name: /Link copiado/ })).toBeVisible();

  // Ver como cliente mostra preço corrigido; voltar preserva estado.
  await page.getByRole("button", { name: "Ver como cliente" }).click();
  await expect(page.getByText(/195,00/)).toBeVisible();
  await page.getByRole("button", { name: "Voltar para revisão" }).click();

  // Publicar exige confirmação explícita.
  if (variant === "a") await page.getByRole("button", { name: "Próximo passo" }).click();
  await page.getByRole("button", { name: "Publicar site" }).click();
  await expect(page.getByRole("button", { name: "Confirmar publicação" })).toBeDisabled();
  await page.getByLabel(/Confirmo que revisei/).check();
  await page.getByRole("button", { name: "Confirmar publicação" }).click();
  await expect(page.getByText(/Site publicado/)).toBeVisible();
  expect(await noHorizontalOverflow(page)).toBe(true);
}

for (const v of ["a", "b", "c"] as const) {
  test(`operator draft variante ${v}: fluxo completo até publicar`, async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await fullFlow(page, v);
  });
}

test("operator draft: expirado, revogado e switcher de variantes", async ({ page }) => {
  await page.goto("/prototype/operator-draft?variant=b");
  await page.getByRole("button", { name: "Simular draft expirado" }).click();
  await expect(page.getByText("Draft expirado.")).toBeVisible();
  await page.getByRole("button", { name: "Pedir novo draft" }).click();

  await page.getByRole("button", { name: "Usar exemplo Rio e Ilha Grande" }).click();
  await page.getByRole("button", { name: "Importar draft" }).click();
  await page.getByRole("button", { name: "Gerar preview privado" }).click();
  await page.getByRole("button", { name: "Revogar link" }).click();
  await expect(page.getByText("Link revogado.")).toBeVisible();

  // Switcher fixo no fundo troca de variante de verdade.
  await page.getByRole("link", { name: "C", exact: true }).click();
  await expect(page).toHaveURL(/variant=c/);
  await expect(page.getByText(/Checklist guiado/)).toBeVisible();
  await page.getByRole("link", { name: "A", exact: true }).click();
  await expect(page).toHaveURL(/variant=a/);
  await expect(page.getByText(/Assistente em passos/)).toBeVisible();
});
