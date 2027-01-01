import { test, expect, noHorizontalOverflow } from "./fixtures";
import { QA_TEST_USER, TestDataCleanup } from "./test-data";
import type { Page } from "@playwright/test";

/**
 * Issue #22 brand setup (screen 07): critical flows only.
 * Supabase Auth + REST + Storage are route-mocked; no real data is created,
 * so cleanup is a no-op record of what a real run would delete (roteiro).
 */
const cleanup = new TestDataCleanup();
test.afterAll(async () => {
  await cleanup.run();
});

const PNG_1PX = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAwMCAO+ip1sAAAAASUVORK5CYII=",
  "base64",
);

async function mockSession(page: Page) {
  await page.goto("/");
  await page.evaluate((u) => {
    const jwt =
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwiYXVkIjoiYXV0aGVudGljYXRlZCIsImV4cCI6OTk5OTk5OTk5OX0.signature";
    const session = {
      access_token: jwt,
      refresh_token: "qa",
      token_type: "bearer",
      expires_in: 3600,
      expires_at: Math.floor(Date.now() / 1000) + 3600,
      user: {
        id: u.id,
        email: u.email,
        app_metadata: { provider: "google" },
        user_metadata: {},
        created_at: "2027-01-01T00:00:00Z",
        aud: "authenticated",
        role: "authenticated",
      },
    };
    document.cookie =
      "sb-e2e-mock-auth-token=base64-" +
      btoa(JSON.stringify(session))
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "") +
      "; path=/";
  }, QA_TEST_USER);
  await page.route("**/auth/v1/**", async (r) =>
    r.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: QA_TEST_USER.id,
        email: QA_TEST_USER.email,
        app_metadata: { provider: "google" },
        user_metadata: {},
        aud: "authenticated",
        role: "authenticated",
        created_at: "2027-01-01T00:00:00Z",
      }),
    }),
  );
}

type MockOptions = {
  existingSite?: Record<string, unknown> | null;
  duplicateSlug?: boolean;
};

async function mockRest(page: Page, options: MockOptions = {}) {
  const captured = {
    operatorBodies: [] as Array<Record<string, unknown>>,
    siteBodies: [] as Array<Record<string, unknown>>,
    siteUrls: [] as string[],
    storageUploads: [] as string[],
  };
  await page.route("**/rest/v1/operators*", async (route) => {
    captured.operatorBodies.push(route.request().postDataJSON());
    await route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify([{ id: QA_TEST_USER.id }]),
    });
  });
  await page.route("**/rest/v1/sites*", async (route) => {
    const request = route.request();
    if (request.method() === "GET") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(
          options.existingSite ? [options.existingSite] : [],
        ),
      });
      return;
    }
    captured.siteBodies.push(request.postDataJSON());
    captured.siteUrls.push(request.url());
    if (options.duplicateSlug) {
      await route.fulfill({
        status: 409,
        contentType: "application/json",
        body: JSON.stringify({
          code: "23505",
          message:
            'duplicate key value violates unique constraint "sites_slug_key"',
          details: "Key (slug)=(vagalume) already exists.",
          hint: null,
        }),
      });
      return;
    }
    await route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify(request.postDataJSON()),
    });
  });
  await page.route("**/storage/v1/object/**", async (route) => {
    const request = route.request();
    if (request.method() === "GET") {
      await route.fulfill({ status: 200, contentType: "image/png", body: PNG_1PX });
      return;
    }
    captured.storageUploads.push(request.url());
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ Key: "operator-logos/logo.png" }),
    });
  });
  return captured;
}

test.describe("brand setup #22 (screen 07)", () => {
  test("homepage lists waitlist + features, shows real studio preview, CTA opens studio", async ({
    page,
  }) => {
    await page.route("**/auth/v1/**", async (r) =>
      r.fulfill({
        status: 401,
        contentType: "application/json",
        body: '{"msg":"no session"}',
      }),
    );
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Tudo o que o seu site faz" }),
    ).toBeVisible();
    await expect(page.getByText("Lista de espera", { exact: true })).toBeVisible();
    await expect(page.getByText(/lugares do veículo esgotam/)).toBeVisible();
    await expect(page.getByText("preço fixo por rota")).toBeVisible();
    await expect(page.locator("#features > div > *")).toHaveCount(8);
    // Mini real brand setup interface replaced the brand card placeholder.
    await expect(page.getByText("Salvar site")).toBeVisible();
    expect(await noHorizontalOverflow(page)).toBe(true);
    await page.getByRole("link", { name: "Crie seu site" }).first().click();
    await expect(page).toHaveURL(/\/login\?next=%2Fstudio$/);
  });

  test("unauthenticated visitor is redirected to login", async ({ page }) => {
    await page.route("**/auth/v1/**", async (r) =>
      r.fulfill({
        status: 401,
        contentType: "application/json",
        body: '{"msg":"no session"}',
      }),
    );
    await page.goto("/studio");
    await expect(page).toHaveURL(/\/login\?next=%2Fstudio$/);
  });

  test("dashboard link opens studio, existing site loads, edit + logo + save succeeds", async ({
    page,
  }) => {
    await mockSession(page);
    const captured = await mockRest(page, {
      existingSite: {
        company_name: "Vagalume Transfers",
        slug: "vagalume",
        brand_color: "#0F766E",
        logo_path: `${QA_TEST_USER.id}/logo.png`,
      },
    });
    await page.goto("/dashboard");
    await page.getByRole("link", { name: "Configurar minha marca" }).click();
    await expect(page).toHaveURL(/\/studio$/);
    await expect(
      page.getByRole("heading", { name: "Deixe com a sua cara" }),
    ).toBeVisible();
    expect(await noHorizontalOverflow(page)).toBe(true);

    // Existing site + public logo URL loaded into form and preview.
    await expect(page.getByLabel("Nome da empresa")).toHaveValue(
      "Vagalume Transfers",
    );
    await expect(page.getByLabel("Endereço web")).toHaveValue("vagalume");
    await expect(page.getByText(".transferbase.app")).toBeVisible();
    await expect(page.getByRole("button", { name: "Verde-azulado" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    const logo = page.getByAltText("Seu logo");
    await expect(logo).toBeVisible();
    await expect(logo).toHaveAttribute(
      "src",
      new RegExp(
        `/storage/v1/object/public/operator-logos/${QA_TEST_USER.id}/logo\\.png`,
      ),
    );
    await expect(page.getByText("Descubra sua próxima escapada")).toBeVisible();
    await expect(page.getByText("Rio → Ilha Grande")).toBeVisible();

    // Live edits: slug sanitised, colour picked, new logo previewed.
    await page.getByLabel("Nome da empresa").fill("Porto Rides");
    await page.getByLabel("Endereço web").fill("Porto Rides!");
    await expect(page.getByLabel("Endereço web")).toHaveValue("portorides");
    await page.getByRole("button", { name: "Terracota" }).click();
    await expect(page.getByRole("button", { name: "Terracota" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await page.getByLabel("Logo", { exact: true }).setInputFiles({
      name: "logo.png",
      mimeType: "image/png",
      buffer: PNG_1PX,
    });
    await expect(logo).toHaveAttribute("src", /^data:image\/png/);

    await page.getByRole("button", { name: "Salvar site" }).click();
    await expect(page.getByRole("button", { name: "Salvo ✓" })).toBeVisible();

    // Contract: operator upsert, site upsert on operator_id, logo in own folder.
    expect(captured.operatorBodies).toEqual([{ id: QA_TEST_USER.id }]);
    expect(captured.siteBodies).toHaveLength(1);
    expect(captured.siteBodies[0]).toMatchObject({
      operator_id: QA_TEST_USER.id,
      company_name: "Porto Rides",
      slug: "portorides",
      brand_color: "#B4460F",
      logo_path: `${QA_TEST_USER.id}/logo.png`,
    });
    expect(captured.siteUrls[0]).toContain("on_conflict=operator_id");
    expect(captured.storageUploads).toHaveLength(1);
    expect(captured.storageUploads[0]).toContain(
      `/storage/v1/object/operator-logos/${QA_TEST_USER.id}/logo.png`,
    );

    // Any edit resets Saved back to Save.
    await page.getByLabel("Nome da empresa").fill("Porto Rides 2");
    await expect(page.getByRole("button", { name: "Salvar site" })).toBeVisible();
  });

  test("duplicate slug shows a clear error and does not mark saved", async ({
    page,
  }) => {
    await mockSession(page);
    await mockRest(page, { duplicateSlug: true });
    await page.goto("/studio");
    await page.getByLabel("Nome da empresa").fill("Ilha Grande Transfers");
    await page.getByLabel("Endereço web").fill("vagalume");
    await page.getByRole("button", { name: "Salvar site" }).click();
    await expect(
      page.getByText("Esse endereço já está em uso. Escolha outro."),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Salvar site" })).toBeVisible();
    await expect(page.getByLabel("Endereço web")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });

  test("reserved and too-short slugs are rejected before any request", async ({
    page,
  }) => {
    await mockSession(page);
    const captured = await mockRest(page);
    await page.goto("/studio");
    await page.getByLabel("Endereço web").fill("admin");
    await page.getByRole("button", { name: "Salvar site" }).click();
    await expect(
      page.getByText("Esse endereço é reservado. Escolha outro."),
    ).toBeVisible();
    await page.getByLabel("Endereço web").fill("ab");
    await page.getByRole("button", { name: "Salvar site" }).click();
    await expect(page.getByText("Use pelo menos 3 caracteres.")).toBeVisible();
    expect(captured.siteBodies).toHaveLength(0);
    expect(captured.operatorBodies).toHaveLength(0);
  });

  test("invalid logo type and oversize logo are rejected with clear errors", async ({
    page,
  }) => {
    await mockSession(page);
    await mockRest(page);
    await page.goto("/studio");
    const logoInput = page.getByLabel("Logo", { exact: true });
    await logoInput.setInputFiles({
      name: "notes.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("not an image"),
    });
    await expect(
      page.getByText("Escolha uma imagem PNG, JPG, WebP ou GIF."),
    ).toBeVisible();
    await logoInput.setInputFiles({
      name: "huge.png",
      mimeType: "image/png",
      buffer: Buffer.alloc(2 * 1024 * 1024 + 1),
    });
    await expect(
      page.getByText("O logo passa de 2 MB. Escolha uma imagem menor."),
    ).toBeVisible();
    // Preview still shows the initial avatar, no broken logo image.
    await expect(page.getByAltText("Seu logo")).toHaveCount(0);
  });
  test("session persists across reload and navigation, no re-login", async ({ page }) => {
    await mockSession(page);
    await mockRest(page, { existingSite: null });
    await page.goto("/studio");
    await expect(page.getByRole("heading", { name: "Deixe com a sua cara" })).toBeVisible();
    await page.reload();
    await expect(page).toHaveURL(/\/studio$/);
    await expect(page.getByRole("heading", { name: "Deixe com a sua cara" })).toBeVisible();
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/dashboard$/);
    await page.goto("/");
    await page.goto("/studio");
    await expect(page).toHaveURL(/\/studio$/);
    const cookies = await page.context().cookies();
    expect(cookies.some((c) => c.name.includes("auth-token"))).toBe(true);
  });

});
