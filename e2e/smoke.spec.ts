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
