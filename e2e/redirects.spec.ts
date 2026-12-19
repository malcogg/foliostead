import { expect, test } from "@playwright/test";

const redirects = [
  ["/pricing.html", "/pricing"],
  ["/pricing-tool.html", "/pricing"],
  ["/agents.html", "/agents"],
  ["/app", "/app/brochures"],
  ["/dashboard", "/app/brochures"],
  ["/dashboard.html", "/app/brochures"],
  ["/guide", "/app/brochures"],
  ["/app/addons", "/app/3d-jobs"],
] as const;

for (const [from, to] of redirects) {
  test(`${from} is a 308 to ${to}`, async ({ request }) => {
    const response = await request.get(from, { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    const location = response.headers().location ?? "";
    expect(new URL(location, "http://127.0.0.1").pathname).toBe(to);
  });
}

test("pricing-tool.html keeps the quote hash", async ({ request, page }) => {
  const response = await request.get("/pricing-tool.html", { maxRedirects: 0 });
  expect(response.status()).toBe(308);
  const location = response.headers().location ?? "";
  expect(location).toContain("#quote");
  await page.goto("/pricing-tool.html");
  expect(new URL(page.url()).hash).toBe("#quote");
  await expect(page.locator("#quote")).toBeInViewport();
});
