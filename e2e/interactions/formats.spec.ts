import { expect, test } from "@playwright/test";
import { waitForStream } from "../stream";

async function assertNoOverflow(page: import("@playwright/test").Page, label: string) {
  const size = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(size.scrollWidth, label).toBeLessThanOrEqual(size.clientWidth);
}

function overlaps(
  a: { x: number; y: number; width: number; height: number },
  b: { x: number; y: number; width: number; height: number },
) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

test("mobile dashboard and studio editor have zero horizontal overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "The check is the 390×844 phone.");
  await page.setViewportSize({ width: 390, height: 844 });

  await page.goto("/app/brochures");
  await page.locator("[data-app-ready]").waitFor();
  await waitForStream(page);
  await assertNoOverflow(page, "mobile dashboard");
  await expect(page.getByText("Ask Grok")).toHaveCount(0);
  await expect(page.getByText("scraped", { exact: false })).toHaveCount(0);

  await page.goto("/app/brochures/local/edit");
  await page.locator("[data-app-ready]").waitFor();
  await waitForStream(page);
  await assertNoOverflow(page, "mobile studio editor");
  await expect(page.getByRole("button", { name: "Ask Folio" })).toBeVisible();
  await expect(page.getByText("Ask Grok")).toHaveCount(0);
  await expect(page.getByText("scraped", { exact: false })).toHaveCount(0);
  await expect(page.locator(".switcher")).toHaveCount(0);

  const pagesPill = page.locator("[data-mobile-pill=pages]");
  const toolsPill = page.locator("[data-mobile-pill=tools]");
  await expect(pagesPill).toBeVisible();
  await expect(toolsPill).toBeVisible();
  await expect(page.getByRole("toolbar", { name: "Text format" })).toHaveCount(0);
  await pagesPill.getByRole("button", { name: "Pages" }).click();
  await expect(page.getByRole("button", { name: "Page 1", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");

  await page.locator("[data-format=single][data-device=mobile]").getByRole("heading", { name: "The water is on the balcony." }).click();
  const formatBar = page.getByRole("toolbar", { name: "Text format" });
  await expect(formatBar).toBeVisible();
  const formatBox = await formatBar.boundingBox();
  const pagesBox = await pagesPill.boundingBox();
  const toolsBox = await toolsPill.boundingBox();
  expect(formatBox && pagesBox && toolsBox).toBeTruthy();
  expect(overlaps(formatBox!, pagesBox!)).toBe(false);
  expect(overlaps(formatBox!, toolsBox!)).toBe(false);

  await page.getByRole("button", { name: "Format" }).click();
  await page.getByRole("button", { name: "Letter tri-fold" }).click();
  await expect(page.getByRole("toolbar", { name: "Fold sheet controls" })).toBeVisible();
  await page.getByRole("button", { name: "More" }).first().click();
  await expect(page.getByRole("switch", { name: "Wide format" })).toBeVisible();
  await expect(page.getByRole("switch", { name: "Matching Print PDF" })).toBeVisible();
});

test("desktop editor is full screen with live page thumbs", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "Full-screen editor is the desktop studio.");
  await page.goto("/app/brochures/local/edit");
  await page.locator("[data-app-ready]").waitFor();
  await waitForStream(page);
  await expect(page.locator("aside.fs-side")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Dashboard" })).toBeVisible();
  await expect(page.getByRole("complementary", { name: "Inspector" })).toHaveCount(0);
  await page.getByRole("button", { name: "Inspector" }).click();
  await expect(page.getByRole("complementary", { name: "Inspector" })).toBeVisible();
  await page.getByRole("button", { name: "Page grid" }).click();
  await expect(page.getByRole("button", { name: "Page 1", exact: true }).locator("article")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Rebuild pages from listing" })).toBeVisible();
  await expect(page.getByText("1,000 credits to publish")).toBeVisible();
});

test("desktop spread stays clear of the inspector from 1024 to 1440", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "The fit check is the desktop studio.");
  for (const width of [1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/app/brochures/local/edit");
    await page.locator("[data-app-ready]").waitFor();
    await waitForStream(page);
    await page.getByRole("button", { name: "Inspector" }).click();
    await expect(page.getByRole("complementary", { name: "Inspector" })).toBeVisible();
    await expect(page.getByRole("complementary", { name: "Ask Folio" })).toBeVisible();
    const pages = page.locator("article.bp.pg");
    const inspector = page.getByRole("complementary", { name: "Inspector" });
    const inspectorBox = await inspector.boundingBox();
    const count = await pages.count();
    expect(count, `${width}px spread pages`).toBeGreaterThan(0);
    expect(inspectorBox, `${width}px inspector`).toBeTruthy();
    for (let i = 0; i < count; i += 1) {
      const pageBox = await pages.nth(i).boundingBox();
      expect(pageBox, `${width}px page ${i + 1}`).toBeTruthy();
      expect(pageBox!.x + pageBox!.width, `${width}px spread stays left of the inspector`).toBeLessThanOrEqual(inspectorBox!.x + 1);
    }
  }
});
