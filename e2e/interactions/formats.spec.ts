import { expect, test } from "@playwright/test";

async function assertNoOverflow(page: import("@playwright/test").Page, label: string) {
  const size = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(size.scrollWidth, label).toBeLessThanOrEqual(size.clientWidth);
}

test("mobile dashboard and studio editor have zero horizontal overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "The check is the 390×844 phone.");
  await page.setViewportSize({ width: 390, height: 844 });

  await page.goto("/app/brochures");
  await page.locator("[data-app-ready]").waitFor();
  await assertNoOverflow(page, "mobile dashboard");
  await expect(page.getByText("Ask Grok")).toHaveCount(0);
  await expect(page.getByText("scraped", { exact: false })).toHaveCount(0);

  await page.goto("/app/brochures/local/edit");
  await page.locator("[data-app-ready]").waitFor();
  await assertNoOverflow(page, "mobile studio editor");
  await expect(page.getByRole("button", { name: "Ask Folio" })).toBeVisible();
  await expect(page.getByText("Ask Grok")).toHaveCount(0);
  await expect(page.getByText("scraped", { exact: false })).toHaveCount(0);
  await expect(page.locator(".switcher")).toHaveCount(0);
});

test("desktop editor is full screen with live page thumbs", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "Full-screen editor is the desktop studio.");
  await page.goto("/app/brochures/local/edit");
  await page.locator("[data-app-ready]").waitFor();
  await expect(page.locator("aside.fs-side")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Back to brochures" })).toBeVisible();
  await expect(page.getByRole("complementary", { name: "Inspector" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Page 1", exact: true }).locator("article")).toBeVisible();
  await expect(page.getByRole("button", { name: "More" })).toBeVisible();
  await page.getByRole("button", { name: "More" }).click();
  await expect(page.getByRole("button", { name: "Rebuild pages from listing" })).toBeVisible();
});
