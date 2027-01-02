import { test, expect, highlight, noHorizontalOverflow } from "./fixtures";
import { QA_TEST_USER, TestDataCleanup } from "./test-data";

const cleanup = new TestDataCleanup();
test.afterAll(async () => { await cleanup.run(); }); // test data deleted; test user kept

test.describe("click-through + edge cases (QA roteiro)", () => {
  test("locale dropdown clicks pt -> es -> en, no overflow, es fully Spanish", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /Idioma/ }).click();
    await page.getByRole("menuitem", { name: /Español/ }).click();
    await expect(page).toHaveURL(/\/es$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page.getByRole("heading", { name: /Reserva 2x más viajes/ })).toBeVisible();
    await expect(page.getByRole("heading", { name: /Reserve 2x mais|Book 2x more/ })).toHaveCount(0);
    expect(await noHorizontalOverflow(page)).toBe(true);
    await page.getByRole("button", { name: /Idioma/ }).click();
    await page.getByRole("menuitem", { name: /English/ }).click();
    await expect(page).toHaveURL(/\/en$/);
    await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
    expect(await noHorizontalOverflow(page)).toBe(true);
  });

  test("es login: Spanish copy, no overflow, keyboard submit empty/long/invalid", async ({ page }) => {
    let otp = 0;
    await page.route("**/auth/v1/otp*", async (r) => { otp++; await r.fulfill({ status: 200, contentType: "application/json", body: "{}" }); });
    await page.goto("/es/login");
    await expect(page.getByLabel("Correo electrónico")).toBeVisible();
    await expect(page.getByRole("button", { name: "Continuar con Google" })).toBeVisible();
    expect(await noHorizontalOverflow(page)).toBe(true);
    const email = page.getByLabel("Correo electrónico");
    await email.click(); await page.keyboard.press("Enter"); // empty
    await expect(page.getByText("Revisa el correo que introdujiste.")).toBeVisible();
    await email.fill("x".repeat(300) + "@example.com"); // long input edge: rejected, no crash
    await page.keyboard.press("Enter");
    await expect(page.getByText("Revisa el correo que introdujiste.")).toBeVisible();
    await email.fill("  QA+Transferbase@Example.COM  "); // trim/case edge
    await page.getByRole("button", { name: /Enviar enlace|Enviar link/ }).click();
    await expect(page.getByText(/Revisa tu correo|Verifica/)).toBeVisible();
    expect(otp).toBeGreaterThanOrEqual(1);
  });

  test("Entrar CTA click lands on login; dashboard signed-out CTA clicks back", async ({ page }) => {
    await page.route("**/auth/v1/**", async (r) => r.fulfill({ status: 401, contentType: "application/json", body: '{"msg":"no session"}' }));
    await page.goto("/");
    await page.getByRole("link", { name: "Entrar" }).click();
    await expect(page).toHaveURL(/\/login$/);
    await page.goto("/dashboard");
    await page.getByRole("link", { name: "Ir para o login" }).click();
    await expect(page).toHaveURL(/\/login$/);
  });
});

test.describe("no broken links", () => {
  test("internal links resolve, unfinished destinations inactive", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText(/Em breve|Visão do viajante/)).toHaveCount(0);
    const hrefs = await page.locator("a[href^='/']").evaluateAll((els) =>
      [...new Set(els.map((e) => e.getAttribute("href")!))]);
    expect(hrefs.length).toBeGreaterThan(0);
    for (const href of hrefs) {
      const res = await page.request.get(href.split("#")[0] || "/");
      expect(res.status(), href).toBeLessThan(400);
    }
  });
});

test.describe("integration + contract (Supabase Auth mocks)", () => {
  test("magic-link request contract: POST /auth/v1/otp shape + redirect", async ({ page }) => {
    let body: Record<string, unknown> = {}; let headers: Record<string, string> = {};
    await page.route("**/auth/v1/otp*", async (route) => {
      body = route.request().postDataJSON(); headers = route.request().headers(); body.__url = route.request().url();
      await route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
    });
    await page.goto("/login?next=/studio");
    await expect(page.getByRole("button", { name: "Continuar com Google" })).toHaveCSS("cursor", "pointer");
    await page.getByLabel("E-mail").fill(QA_TEST_USER.email);
    await page.getByRole("button", { name: "Enviar link de acesso" }).click();
    await expect(page.getByText("Verifique seu e-mail")).toBeVisible();
    expect(await page.title()).not.toContain("—");
    expect(body.email).toBe(QA_TEST_USER.email);
    const otpUrl = decodeURIComponent(decodeURIComponent(String(body.__url)));
    expect(otpUrl).toContain(`${new URL(page.url()).origin}/auth/callback?next=/studio`);
    expect(otpUrl).not.toContain("transferbase-blue.vercel.app");
    expect(headers.apikey).toBeTruthy();
  });

  test("Google click contract: authorize URL provider+redirect_to", async ({ page }) => {
    let authorize = "";
    await page.route("**/auth/v1/authorize*", async (route) => {
      authorize = route.request().url();
      await route.fulfill({ status: 200, contentType: "text/html", body: "<title>mock google</title>" });
    });
    await page.goto("/login?next=/studio");
    const origin = new URL(page.url()).origin;
    await page.getByRole("button", { name: "Continuar com Google" }).click();
    await expect.poll(() => authorize).toContain("provider=google");
    const authorizeUrl = decodeURIComponent(decodeURIComponent(authorize));
    expect(authorizeUrl).toContain(`${origin}/auth/callback?next=/studio`);
    expect(authorizeUrl).not.toContain("transferbase-blue.vercel.app");
  });

  test("callback contract: failure surfaces on login, destination kept, no open redirect", async ({ page }) => {
    await page.route("**/auth/v1/**", async (r) => r.fulfill({ status: 401, contentType: "application/json", body: '{"msg":"no session"}' }));
    await page.goto("/auth/callback?next=/studio");
    await expect(page).toHaveURL(/\/login\?error=callback&next=%2Fstudio$/);
    await expect(page.getByText("Não foi possível concluir o login. Tente de novo.")).toBeVisible();
    await page.goto("/auth/callback?next=https://evil.example.com");
    await expect(page).toHaveURL(/\/login\?error=callback&next=%2Fdashboard$/);
    await page.goto("/auth/callback?error=access_denied&next=/studio");
    await expect(page).toHaveURL(/\/login\?error=callback&next=%2Fstudio$/);
  });

  test("loading is per method: Google click does not load the email button", async ({ page }) => {
    await page.addInitScript(() => {
      const snap = () => {
        const state = [...document.querySelectorAll("button")]
          .map((b) => `${b.textContent?.trim()}|${b.getAttribute("aria-busy")}`).join(";");
        const prev = localStorage.getItem("qa-loading") ?? "";
        if (!prev.includes(state)) localStorage.setItem("qa-loading", `${prev}\n${state}`);
      };
      new MutationObserver(snap).observe(document, { subtree: true, childList: true, attributes: true });
    });
    await page.route("**/auth/v1/authorize*", async (route) => {
      await new Promise((r) => setTimeout(r, 800));
      await route.fulfill({ status: 302, headers: { location: new URL("/login?next=/studio", page.url()).href } });
    });
    await page.goto("/login?next=/studio");
    await page.getByRole("button", { name: "Continuar com Google" }).click();
    await expect(page).toHaveURL(/\/login\?next=%2Fstudio|\/login\?next=\/studio/);
    const states = await page.evaluate(() => localStorage.getItem("qa-loading") ?? "");
    expect(states).toContain("A abrir o Google…|true");
    expect(states).toContain("Enviar link de acesso|false");
    expect(states).not.toContain("Enviando link…|true");
  });

  test("loading is per method: email click does not load the Google button", async ({ page }) => {
    await page.route("**/auth/v1/otp*", async (route) => {
      await new Promise((r) => setTimeout(r, 1200));
      await route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
    });
    await page.goto("/login?next=/studio");
    await page.getByLabel("E-mail").fill(QA_TEST_USER.email);
    await page.getByRole("button", { name: "Enviar link de acesso" }).click();
    await expect(page.getByRole("button", { name: "Enviando link…" })).toHaveAttribute("aria-busy", "true");
    const googleBtn = page.getByRole("button", { name: "Continuar com Google" });
    await expect(googleBtn).toHaveAttribute("aria-busy", "false");
    await expect(googleBtn).not.toContainText("A abrir");
    await expect(page.getByText("Verifique seu e-mail")).toBeVisible();
  });

  test("session contract: dashboard renders mocked session user shape", async ({ page }) => {
    // supabase-js getSession reads localStorage: sb-<ref>-auth-token
    await page.goto("/");
    await page.evaluate((u) => {
      const jwt = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwiYXVkIjoiYXV0aGVudGljYXRlZCIsImV4cCI6OTk5OTk5OTk5OX0.signature"; const session = { access_token: jwt, refresh_token: "qa", token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now()/1000)+3600,
        user: { id: u.id, email: u.email, app_metadata: { provider: "google" }, user_metadata: {}, created_at: "2027-01-01T00:00:00Z", aud: "authenticated", role: "authenticated" } };
      document.cookie = "sb-e2e-mock-auth-token=base64-" + btoa(JSON.stringify(session)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"") + "; path=/";
    }, QA_TEST_USER);
    await page.route("**/auth/v1/**", async (r) => r.fulfill({ status: 200, contentType: "application/json",
      body: JSON.stringify({ id: QA_TEST_USER.id, email: QA_TEST_USER.email, app_metadata: { provider: "google" }, user_metadata: {}, aud: "authenticated", role: "authenticated", created_at: "2027-01-01T00:00:00Z" }) }));
    await page.goto("/dashboard");
    await expect(page.getByText(QA_TEST_USER.email)).toBeVisible();
    await expect(page.getByText(QA_TEST_USER.id)).toBeVisible();
  });
});

test.describe("highlighted QA screenshots (critical only)", () => {
  test("capture highlighted login + es landing", async ({ page }, testInfo) => {
    const dir = "docs/qa/2027-01-01-qa-upgrade"; const s = testInfo.project.name;
    await page.route("**/auth/v1/otp*", async (r) => r.fulfill({ status: 200, contentType: "application/json", body: "{}" }));
    await page.goto("/login");
    await page.getByLabel("E-mail").fill(QA_TEST_USER.email);
    await highlight(page.getByRole("button", { name: "Enviar link de acesso" }));
    await highlight(page.getByRole("button", { name: "Continuar com Google" }));
    await page.screenshot({ path: `${dir}/login-highlight-${s}.jpg`, type: "jpeg", quality: 72 });
    await page.goto("/es");
    await page.waitForTimeout(600);
    await highlight(page.getByRole("button", { name: /Idioma/ }));
    await page.screenshot({ path: `${dir}/landing-es-highlight-${s}.jpg`, type: "jpeg", quality: 72 });
    await page.goto("/en#features");
    await page.waitForTimeout(600);
    await expect(page.locator("#features > h2")).toHaveText("Everything your site does");
    await page.locator("#features").screenshot({ path: `${dir}/features-8cards-${s}.jpg`, type: "jpeg", quality: 72 });
    await page.goto("/es/login");
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${dir}/login-es-${s}.jpg`, type: "jpeg", quality: 72 });
  });
});


test.describe("GTM client critical fixes", () => {
  test("CTA all locales to studio, crawl no 404, footer info links", async ({ page }) => {
    for (const path of ["/", "/en", "/es"]) {
      await page.goto(path);
      const ctas = page.locator("a[href$='/studio']");
      expect(await ctas.count()).toBeGreaterThanOrEqual(2);
      const hrefs = await page.locator("a[href^='/']").evaluateAll((els) => [...new Set(els.map((e) => e.getAttribute("href")!))]);
      expect(hrefs.join(" ")).not.toContain("signup");
      for (const href of hrefs) {
        const res = await page.request.get(href.split("#")[0] || "/");
        expect(res.status(), href).toBeLessThan(400);
      }
    }
    await page.goto("/");
    await expect(page.getByText("Rio de Janeiro → Ilha Grande").first()).toBeVisible();
    await expect(page.getByText(/R\$ 240/).first()).toBeVisible();
    await expect(page.getByText(/© 2027 transferbase/)).toBeVisible();
    for (const name of [/Preço da plataforma/, /Termos/, /Privacidade/, /Contato/]) {
      await expect(page.getByRole("link", { name })).toBeVisible();
    }
    await page.getByRole("link", { name: /Termos/ }).click();
    await expect(page.getByRole("heading", { name: "Termos" })).toBeVisible();
  });
  test("sitemap robots and branded localized 404", async ({ page }) => {
    const sm = await page.request.get("/sitemap.xml");
    expect(sm.status()).toBe(200); const smText = await sm.text(); for (const u of ["/info/pricing","/en/info/terms","/es/info/privacy","/info/contact"]) expect(smText).toContain(u);
    const rb = await page.request.get("/robots.txt");
    expect(rb.status()).toBe(200); const rbText = await rb.text(); for (const u of ["/login","/en/login","/es/login","/studio","/en/studio","/es/studio"]) expect(rbText).toContain(u);
    await page.goto("/en/does-not-exist");
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
    await page.getByRole("link", { name: "Back to homepage" }).click();
    await expect(page).toHaveURL(/\/en$/);
    await page.goto("/es/no-existe");
    await expect(page.getByRole("heading", { name: "Página no encontrada" })).toBeVisible();
  });
  test("locale cookie does not override unprefixed shared link", async ({ page, context, baseURL }) => {
    await context.addCookies([{ name: "NEXT_LOCALE", value: "en", url: baseURL ?? "http://localhost:3000" }]);
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  });
});

test.describe("GTM retest consistency", () => {
  test("redirects pt signup legal and route shortcut, localized 404", async ({ page }) => {
    await page.goto("/pt"); await expect(page).toHaveURL(/:\d+\/$/);
    await page.goto("/en/signup"); await expect(page).toHaveURL(/\/en\/login/);
    await page.goto("/terms"); await expect(page.getByRole("heading", { name: "Termos" })).toBeVisible();
    await page.goto("/en/privacy"); await expect(page.getByRole("heading", { name: "Privacy" })).toBeVisible();
    await page.goto("/s/easy-transfer/rio-ilha-grande");
    await expect(page).toHaveURL(/\/s\/easy-transfer\/routes\/rio-ilha-grande$/);
    await page.goto("/en/s/easy-transfer/nope");
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
    await page.getByRole("link", { name: "Back to homepage" }).click();
    await expect(page).toHaveURL(/\/en$/);
  });
});

test.describe("launch consistency", () => {
  test("info pages real content, login links, titles, no placeholders", async ({ page }) => {
    for (const [path, heading, text] of [["/info/pricing","Preço da plataforma","Sem comissão"],["/en/info/terms","Terms","no commission"],["/es/info/privacy","Privacidad","No vendemos"],["/info/contact","Contato","jjunior@muse.ai"]] as const) {
      await page.goto(path);
      await expect(page.getByRole("heading", { name: heading })).toBeVisible();
      await expect(page.getByText(new RegExp(text))).toBeVisible();
      await expect(page).toHaveTitle(new RegExp(heading));
      await expect(page.getByText(/Em breve|Coming soon|Muy pronto/)).toHaveCount(0);
    }
    await page.goto("/login");
    await expect(page).toHaveTitle(/Crie seu site/);
    await page.getByRole("link", { name: "Termos" }).click();
    await expect(page).toHaveURL(/\/info\/terms$/);
    await page.goto("/es");
    await expect(page.getByText(/240 R\$/).first()).toBeVisible();
    await expect(page.getByText(/Muy pronto|Vista del viajero/)).toHaveCount(0);
    await page.goto("/en/does-not-exist");
    await expect(page).toHaveTitle(/Page not found/);
  });
});

test.describe("GTM launch medium low", () => {
  test("mock CTA price info footer switcher legal pricing contact", async ({ page }) => {
    await page.goto("/en");
    await expect(page.getByText("R$ 240 per person")).toBeVisible();
    await expect(page.getByText("Book", { exact: true }).first()).toBeVisible();
    await page.goto("/en/info/pricing");
    await expect(page.getByText(/announced during onboarding/)).toBeVisible();
    await expect(page.getByRole("link", { name: /Terms/ })).toBeVisible();
    await page.goto("/info/terms");
    await expect(page.getByText(/Entidade legal e data de vigência pendentes/)).toBeVisible();
    await page.goto("/es/info/contact");
    await expect(page.getByRole("link", { name: "jjunior@muse.ai" })).toHaveAttribute("href", "mailto:jjunior@muse.ai");
    const rb = await page.request.get("/robots.txt"); const txt = await rb.text();
    for (const u of ["/studio","/en/studio","/es/studio","/login","/en/login","/es/login"]) expect(txt).toContain(`Disallow: ${u}`);
    await page.goto("/es/xyz"); await expect(page).toHaveTitle(/Página no encontrada\. transferbase/);
  });
});
