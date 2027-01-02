import { test, expect } from "./fixtures";

// Protótipo D (issues #14 e #58): fluxo completo de embarque nas 3 variantes.
// Cliques reais, consola zero (fixture), alvos de toque >= 44px, sem overflow.
const SHOT = "docs/qa/2027-01-02-proto-pickup";

async function noOverflow(page: import("@playwright/test").Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

async function touchTargets(page: import("@playwright/test").Page) {
  const small = await page.evaluate(() =>
    Array.from(document.querySelectorAll("button"))
      .filter((b) => b.offsetParent !== null)
      .map((b) => ({ t: b.textContent?.trim().slice(0, 30), h: b.getBoundingClientRect().height }))
      .filter((b) => b.h < 44),
  );
  expect(small).toEqual([]);
}

test("variante A: janela, véspera, GPS liga e desliga, embarque", async ({ page }, info) => {
  await page.goto("/prototype/pickup?variant=a");
  await expect(page.getByText("7h30 às 8h00")).toBeVisible();
  await noOverflow(page);
  await touchTargets(page);
  await page.screenshot({ path: `${SHOT}/a-reserva-${info.project.name}.png`, fullPage: true });

  await page.getByRole("button", { name: "Avançar para a véspera" }).click();
  await expect(page.getByText("7h40").first()).toBeVisible();
  await expect(page.getByText(/pode atrasar um pouco, até cerca de 10 minutos/).first()).toBeVisible();
  await expect(page.getByLabel("Mensagem simulada de WhatsApp")).toContainText("TB-2481");
  await page.screenshot({ path: `${SHOT}/a-vespera-${info.project.name}.png`, fullPage: true });

  // Operador ajusta, viajante vê atualização.
  await page.getByRole("button", { name: "Atrasar 15 minutos" }).click();
  await expect(page.getByText(/Horário atualizado pelo operador/)).toBeVisible();
  await expect(page.getByText("7h55").first()).toBeVisible();

  await page.getByRole("button", { name: "Avançar para o dia do embarque" }).click();
  await expect(page.getByText("Motorista a caminho")).toBeVisible();
  await expect(page.getByText(/GPS ligado/)).toBeVisible();
  await page.getByRole("button", { name: "Desligado", exact: true }).click();
  await expect(page.getByText(/GPS desligado. Sem posição ao vivo/)).toBeVisible();
  await expect(page.getByText(/Sem GPS, você acompanha/)).toBeVisible();
  await page.screenshot({ path: `${SHOT}/a-dia-sem-gps-${info.project.name}.png`, fullPage: true });
  await page.getByRole("button", { name: "Ligado", exact: true }).click();

  await page.getByRole("button", { name: "Mensagem ao motorista" }).click();
  await expect(page.getByText(/Mensagem enviada ao motorista Rui/)).toBeVisible();
  await page.getByRole("button", { name: "Cheguei ao ponto" }).click();
  await expect(page.getByText(/Você marcou que chegou ao ponto/)).toBeVisible();
  await page.getByRole("button", { name: "Confirmar embarque na van" }).click();
  await expect(page.getByText("Embarque confirmado")).toBeVisible();
  await page.screenshot({ path: `${SHOT}/a-embarque-${info.project.name}.png`, fullPage: true });
});

test("variante B: mapa primeiro e disrupção com remarcação", async ({ page }, info) => {
  await page.goto("/prototype/pickup?variant=b");
  await expect(page.getByText("Embarque entre 7h30 e 8h00")).toBeVisible();
  await noOverflow(page);
  await page.screenshot({ path: `${SHOT}/b-reserva-${info.project.name}.png`, fullPage: true });
  await page.getByRole("button", { name: "Avançar para a véspera" }).click();
  await expect(page.getByText("7h40").first()).toBeVisible();
  await page.getByRole("button", { name: "Avançar para o dia do embarque" }).click();
  await expect(page.getByLabel("Mapa simulado")).toBeVisible();
  await page.screenshot({ path: `${SHOT}/b-dia-${info.project.name}.png`, fullPage: true });
  await page.getByRole("button", { name: /Simular atraso maior/ }).click();
  await expect(page.getByText(/Mar agitado. Barco das 9h30 suspenso/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Confirmar remarcação" })).toBeDisabled();
  await page.getByRole("button", { name: "Barco das 11h00" }).click();
  await page.getByRole("button", { name: "Confirmar remarcação" }).click();
  await expect(page.getByText("Remarcação confirmada")).toBeVisible();
  await expect(page.getByText(/Novo barco às/)).toContainText("11h00");
  await page.screenshot({ path: `${SHOT}/b-remarcado-${info.project.name}.png`, fullPage: true });
});

test("variante C: conversa guiada até o embarque", async ({ page }, info) => {
  await page.goto("/prototype/pickup?variant=c");
  await expect(page.getByText(/Reserva TB-2481 confirmada/)).toBeVisible();
  await noOverflow(page);
  await touchTargets(page);
  await page.screenshot({ path: `${SHOT}/c-reserva-${info.project.name}.png`, fullPage: true });
  await page.getByRole("button", { name: "Entendi, aguardo a hora exata" }).click();
  await expect(page.getByText(/Hora exata de amanhã/)).toContainText("7h40");
  await page.getByRole("button", { name: "Perfeito, até amanhã" }).click();
  await expect(page.getByText(/Estou a caminho/)).toBeVisible();
  await page.screenshot({ path: `${SHOT}/c-dia-${info.project.name}.png`, fullPage: true });
  await page.getByRole("button", { name: "Cheguei ao ponto" }).click();
  await expect(page.getByText(/Recebido. Já estou chegando/)).toBeVisible();
  await page.getByRole("button", { name: "Confirmar embarque na van" }).click();
  await expect(page.getByText("Embarque confirmado")).toBeVisible();
});

test("switcher troca variante sem sobrepor CTA e mantém o fluxo", async ({ page }) => {
  await page.goto("/prototype/pickup?variant=a");
  await page.getByRole("button", { name: "B. Mapa" }).click();
  await expect(page).toHaveURL(/variant=b/);
  await expect(page.getByText("Embarque entre 7h30 e 8h00")).toBeVisible();
  await page.getByRole("button", { name: "C. Conversa" }).click();
  await expect(page).toHaveURL(/variant=c/);
  await page.getByRole("button", { name: "A. Cartão" }).click();
  await expect(page).toHaveURL(/variant=a/);
  const cta = page.getByRole("button", { name: "Avançar para a véspera" });
  await cta.scrollIntoViewIfNeeded();
  const overlap = await page.evaluate(() => {
    const nav = document.querySelector("nav[aria-label='Variantes do protótipo']")!;
    const buttons = Array.from(document.querySelectorAll("main button")).filter(
      (b) => !nav.contains(b) && (b as HTMLElement).offsetParent !== null,
    );
    const navTop = nav.getBoundingClientRect().top;
    return buttons.some((b) => {
      const r = b.getBoundingClientRect();
      return r.bottom > navTop && r.top < window.innerHeight;
    });
  });
  expect(overlap).toBe(false);
});
