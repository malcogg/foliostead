import { expect, test } from "@playwright/test";

for (const path of ["/", "/pricing.html", "/dashboard", "/alp"]) {
  test(path + " still answers", async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status() ?? 0).toBeLessThan(400);
  });
}

test("unknown brochure slug is a 404", async ({ page }) => {
  const response = await page.goto("/b/not-a-slug");
  expect(response?.status()).toBe(404);
});

test("sample mint stays open and a customer mint does not hand out a slug", async ({ request }) => {
  const sample = await request.post("/api/flipbook", { data: { kind: "a1a3d" } });
  expect(sample.ok(), await sample.text()).toBeTruthy();
  const minted = (await sample.json()) as { path?: string; slug?: string };
  expect(minted.path).toMatch(/^\/b\//);
  expect(minted.slug).toBeTruthy();

  const book = await request.get(minted.path!);
  expect(book.ok()).toBeTruthy();
  const html = await book.text();
  expect(html).toContain(`https://www.foliostead.app/b/${minted.slug}`);
  expect(html).toContain(`https://www.foliostead.app/api/og/brochure/${minted.slug}`);
  expect(html).toContain('og:image:width" content="1200"');
  expect(html).toContain('twitter:card" content="summary_large_image"');

  const og = await request.get(`/api/og/brochure/${minted.slug}`);
  expect(og.ok()).toBeTruthy();
  expect(og.headers()["content-type"]).toMatch(/image\/png/);
  expect(og.headers()["cache-control"]).toContain("max-age=86400");
  const png = await og.body();
  expect(png.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBeTruthy();

  const missingOg = await request.get("/api/og/brochure/not-a-slug");
  expect(missingOg.status()).toBe(404);

  const customer = await request.post("/api/flipbook", { data: { kind: "hastings" } });
  expect([401, 503]).toContain(customer.status());
  const denied = (await customer.json()) as { path?: string; slug?: string };
  expect(denied.path).toBeUndefined();
  expect(denied.slug).toBeUndefined();
});

test("keyless editor sample opens and unknown ids 404", async ({ page, request }, info) => {
  const sample = await page.goto("/app/brochures/local/edit");
  expect(sample?.status()).toBe(200);
  if (info.project.name === "mobile") {
    await expect(page.locator("[data-format=single][data-device=mobile]")).toBeVisible();
    await expect(page.getByRole("heading", { name: "The water is on the balcony." })).toBeVisible();
  } else {
    await expect(page.locator("#pg").getByRole("heading", { name: "The water is on the balcony." })).toBeVisible();
  }
  const missing = await page.goto("/app/brochures/not-a-uuid/edit");
  expect(missing?.status()).toBe(404);
  const api = await request.get("/api/brochures/not-a-uuid");
  expect(api.status()).toBe(503);
  const patch = await request.patch("/api/brochures/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", {
    data: { pages: "nope" },
  });
  expect(patch.status()).toBe(503);
  const publish = await request.post("/api/brochures/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/publish");
  expect(publish.status()).toBe(503);
  const imported = await request.post("/api/brochures/import", { data: { url: "https://example.com", rightsConfirmed: true } });
  expect(imported.status()).toBe(503);
  const siteLead = await request.post("/api/site-leads", { data: { kind: "waitlist", email: "ada@example.com", sourcePath: "/" } });
  expect(siteLead.status()).toBe(503);
});

test("security headers cover the app and leave brochure books embeddable", async ({ request }) => {
  const home = await request.get("/");
  expect(home.headers()["x-content-type-options"]).toBe("nosniff");
  expect(home.headers()["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(home.headers()["permissions-policy"]).toContain("camera=()");
  const app = await request.get("/app/brochures");
  expect(app.headers()["x-frame-options"]).toBe("DENY");
  expect(app.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
  const intake = await request.get("/new");
  expect(intake.headers()["x-frame-options"]).toBe("DENY");
  const minted = await request.post("/api/flipbook", { data: { kind: "a1a3d" } });
  expect(minted.ok(), await minted.text()).toBeTruthy();
  const book = await request.get(((await minted.json()) as { path: string }).path);
  expect(book.headers()["x-frame-options"] ?? "").not.toBe("DENY");
});

test("homepage Sign in and Create brochure open the auth pages", async ({ page }, info) => {
  await page.goto("/");
  await expect(page.getByText("Create your account")).toHaveCount(0);
  await expect(page.locator("header").getByRole("link", { name: "Start free" })).toHaveCount(0);
  if (info.project.name === "desktop") {
    await page.locator(".nav-account").getByRole("link", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/sign-in/);
  } else {
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.locator("#navPanel").getByRole("link", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/sign-in/);
  }
  await page.goto("/");
  await page.getByRole("button", { name: "Create brochure →" }).click();
  await expect(page).toHaveURL(/\/sign-up/);
});

test("unknown company page slug is a 404", async ({ page }) => {
  const response = await page.goto("/c/not-a-public-slug");
  expect(response?.status()).toBe(404);
});

test("pricing and capture-guide auth links open the auth pages", async ({ page }) => {
  await page.goto("/pricing");
  await expect(page.getByText("Sign in opens in a later step.")).toHaveCount(0);
  await expect(page.getByText("Start free opens in a later step.")).toHaveCount(0);
  await expect(page.getByText("Create your account")).toHaveCount(0);
  await page.getByRole("link", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/sign-in/);
  await page.goto("/pricing");
  await page.locator("#screen").getByRole("link", { name: "Start free" }).click();
  await expect(page).toHaveURL(/\/sign-up/);
  await page.goto("/pricing");
  await page.getByRole("link", { name: "Top up" }).click();
  await expect(page).toHaveURL(/\/app\/billing|\/sign-in/);
  await page.goto("/capture-guide");
  await page.getByRole("link", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/sign-in/);
  await page.goto("/capture-guide");
  await page.getByRole("link", { name: "Start free" }).click();
  await expect(page).toHaveURL(/\/sign-up/);
});

test("agents and whats-new Start free open sign-up", async ({ page }) => {
  await page.goto("/agents");
  await expect(page.getByText("Create your account")).toHaveCount(0);
  await page.getByRole("link", { name: "Start free" }).click();
  await expect(page).toHaveURL(/\/sign-up/);
  await page.goto("/whats-new.html");
  await expect(page.getByText("Create your account")).toHaveCount(0);
  await page.getByRole("link", { name: "Start free" }).click();
  await expect(page).toHaveURL(/\/sign-up/);
});

test("labeled AI walkthrough opens with the four rooms", async ({ page, request }) => {
  const response = await page.goto("/walk/a1a-122-ai");
  expect(response?.status()).toBe(200);
  await expect(page.locator(".notice")).toHaveText("AI-generated 3D from listing photos — layout may differ");
  await expect(page.getByRole("navigation", { name: "Rooms" }).getByRole("link", { name: "Living room" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Kitchen" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Primary bedroom" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Balcony" })).toBeVisible();
  await page.getByRole("link", { name: "Kitchen" }).click();
  await expect(page).toHaveURL(/room=kitchen/);
  await expect(page.getByRole("link", { name: "Kitchen" })).toHaveAttribute("aria-current", "page");

  for (const file of ["listing.json", "living.spz", "kitchen.spz", "bedroom.spz", "balcony.spz"]) {
    const asset = await request.get(`/walk/a1a-122-ai/${file}`);
    expect(asset.status(), file).toBe(200);
  }
});

test("SSO callback routes answer", async ({ page }) => {
  for (const path of ["/sign-in/sso-callback", "/sign-up/sso-callback"]) {
    const response = await page.goto(path);
    expect(response?.status() ?? 0, path).toBeLessThan(400);
  }
});
