import { expect, test } from "@playwright/test";

test("path defaults and a saved theme choice", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Switch to dark mode" }).first().click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect.poll(() => page.evaluate(() => localStorage.getItem("fs-theme"))).toBe("dark");

  await page.goto("/app/brochures");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await page.goto("/app/new");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await page.evaluate(() => localStorage.removeItem("fs-theme"));
  await page.goto("/app/brochures/local/edit");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await page.goto("/app/brochures");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("homepage composer stores create intent", async ({ page }) => {
  await page.goto("/");
  await page.locator("#heroInput").fill("https://example.com/listing");
  await page.getByRole("button", { name: "Create brochure →" }).click();
  await expect(page).toHaveURL(/\/sign-up/);
  const stored = await page.evaluate(() => sessionStorage.getItem("fs-create-intent"));
  expect(stored).toContain("https://example.com/listing");
});
