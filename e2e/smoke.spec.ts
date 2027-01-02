import { test, expect } from "./fixtures";
import type { Page } from "@playwright/test";

/** Collect console errors; fail the test if any appear. */
function watchConsole(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error" && !msg.text().startsWith("Failed to load resource")) errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(String(err)));
  return errors;
}

test.describe("landing", () => {
  test("pt-BR loads with headline and logo, no console errors", async ({ page }) => {
    const errors = watchConsole(page);
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /Reserve 2x mais viagens/ }),
    ).toBeVisible();
    await expect(page.getByLabel("transferbase").first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Entrar" })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("EN switch shows English landing", async ({ page }) => {
    await page.goto("/en");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
  });
});

test.describe("login (variant A final)", () => {
  test("renders email + Google only, no password/phone/switcher", async ({ page }) => {
    const errors = watchConsole(page);
    await page.goto("/login");
    await expect(page.getByLabel("E-mail")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Continuar com Google" }),
    ).toBeVisible();
    await expect(page.locator('input[type="password"]')).toHaveCount(0);
    await expect(page.locator('input[type="tel"]')).toHaveCount(0);
    await expect(page.getByText(/Protótipo/)).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test("invalid email shows validation error, sends nothing", async ({ page }) => {
    let otpCalls = 0;
    await page.route("**/auth/v1/otp*", async (route) => {
      otpCalls++;
      await route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
    });
    await page.goto("/login");
    await page.getByLabel("E-mail").fill("nao-e-email");
    await page.getByRole("button", { name: "Enviar link de acesso" }).click();
    await expect(page.getByText("Confira o e-mail digitado.")).toBeVisible();
    expect(otpCalls).toBe(0);
  });

  test("magic link sent state (mocked Supabase 200)", async ({ page }) => {
    await page.route("**/auth/v1/otp*", async (route) => {
      await route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
    });
    await page.goto("/login");
    await page.getByLabel("E-mail").fill("jair@empresa.com.br");
    await page.getByRole("button", { name: "Enviar link de acesso" }).click();
    await expect(page.getByText("Verifique seu e-mail")).toBeVisible();
    await expect(page.getByText(/Clique no link do e-mail/)).toBeVisible();
  });

  test("rate limit message (mocked Supabase 429)", async ({ page }) => {
    await page.route("**/auth/v1/otp*", async (route) => {
      await route.fulfill({
        status: 429,
        contentType: "application/json",
        body: JSON.stringify({
          code: "over_email_send_rate_limit",
          msg: "email rate limit exceeded",
        }),
      });
    });
    await page.goto("/login");
    await page.getByLabel("E-mail").fill("jair@empresa.com.br");
    await page.getByRole("button", { name: "Enviar link de acesso" }).click();
    await expect(page.getByText(/Limite de e-mails atingido/)).toBeVisible();
  });
});

test.describe("dashboard signed-out", () => {
  test("shows signed-out CTA to login", async ({ page }) => {
    await page.route("**/auth/v1/**", async (route) => {
      await route.fulfill({
        status: 401,
        contentType: "application/json",
        body: JSON.stringify({ msg: "no session" }),
      });
    });
    await page.goto("/dashboard");
    await expect(page.getByText("Você não está logado")).toBeVisible();
    await expect(page.getByRole("link", { name: "Ir para o login" })).toBeVisible();
  });
});

test.describe("español + dropdown de idiomas", () => {
  test("es landing and login render in Spanish", async ({ page }) => {
    await page.goto("/es");
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(
      page.getByRole("heading", { name: /Reserva 2x más viajes/ }),
    ).toBeVisible();
    await page.goto("/es/login");
    await expect(page.getByLabel("Correo electrónico")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Continuar con Google" }),
    ).toBeVisible();
  });

  test("dropdown switches pt-BR -> Español with flags", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /Idioma/ }).click();
    await expect(page.getByRole("menuitem", { name: /Português/ })).toBeVisible();
    await expect(page.getByRole("menuitem", { name: /English/ })).toBeVisible();
    await page.getByRole("menuitem", { name: /Español/ }).click();
    await expect(page).toHaveURL(/\/es$/);
    await expect(
      page.getByRole("heading", { name: /Reserva 2x más viajes/ }),
    ).toBeVisible();
  });
});

test.describe("header responsive (Jair screenshot 1 Jan 2027)", () => {
  const cases = [
    { path: "/", signIn: "Entrar", create: "Crie seu site", label: "Português" },
    { path: "/en", signIn: "Sign in", create: "Create your site", label: "English" },
    { path: "/es", signIn: "Iniciar sesión", create: "Crea tu sitio", label: "Español" },
  ];
  for (const c of cases) {
    test(`header one line, no overflow ${c.path}`, async ({ page }) => {
      const errors = watchConsole(page);
      if (page.viewportSize()!.width < 640) await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(c.path);
      const signIn = page.getByRole("link", { name: c.signIn, exact: true });
      const create = page.getByRole("link", { name: c.create, exact: true }).first();
      await expect(signIn).toBeVisible();
      await expect(create).toBeVisible();
      const signBox = await signIn.boundingBox();
      const createBox = await create.boundingBox();
      expect(signBox).not.toBeNull();
      expect(createBox).not.toBeNull();
      // One line: a wrapped "Sign / in" would be roughly double height.
      expect(signBox!.height).toBeLessThan(32);
      expect(createBox!.height).toBeLessThan(56);
      const width = page.viewportSize()!.width;
      expect(signBox!.x + signBox!.width).toBeLessThanOrEqual(width);
      expect(createBox!.x + createBox!.width).toBeLessThanOrEqual(width);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);
      // Language selector compact flag only on mobile, label on desktop.
      const trigger = page.getByRole("button", { name: /Idioma/ });
      if (width < 640) {
        await expect(trigger.getByText(c.label)).toBeHidden();
        const tBox = await trigger.boundingBox();
        expect(tBox!.width).toBeLessThan(80);
      } else {
        await expect(trigger.getByText(c.label)).toBeVisible();
      }
      expect(errors).toEqual([]);
    });
  }
});
