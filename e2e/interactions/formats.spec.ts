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

async function assertFullyVisible(
  page: import("@playwright/test").Page,
  locator: import("@playwright/test").Locator,
  label: string,
  viewport: { width: number; height: number },
) {
  await expect(locator, label).toBeVisible();
  const box = await locator.boundingBox();
  expect(box, `${label} box`).toBeTruthy();
  expect(box!.width, `${label} width`).toBeGreaterThan(0);
  expect(box!.height, `${label} height`).toBeGreaterThan(0);
  expect(box!.x, `${label} left`).toBeGreaterThanOrEqual(0);
  expect(box!.y, `${label} top`).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width, `${label} right`).toBeLessThanOrEqual(viewport.width + 1);
  expect(box!.y + box!.height, `${label} bottom`).toBeLessThanOrEqual(viewport.height + 1);
  const clipped = await locator.evaluate((node) => {
    const header = node.closest("header");
    if (!header) return false;
    const parent = header.getBoundingClientRect();
    const self = node.getBoundingClientRect();
    return self.left < parent.left - 1 || self.right > parent.right + 1 || header.scrollWidth > header.clientWidth + 1;
  });
  expect(clipped, `${label} clipped in the header`).toBe(false);
}

async function assertNoTextOverflow(locator: import("@playwright/test").Locator, label: string) {
  const overflow = await locator.evaluate((node) => node.scrollWidth > node.clientWidth + 1 || node.scrollHeight > node.clientHeight + 1);
  expect(overflow, `${label} text overflow`).toBe(false);
}

test("desktop editor chrome stays unclipped at 1280 and 1440", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "The chrome fit check is the desktop studio.");
  for (const viewport of [
    { width: 1280, height: 800 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto("/app/brochures/local/edit");
    await page.locator("[data-app-ready]").waitFor();
    await waitForStream(page);
    await assertNoOverflow(page, `${viewport.width}px editor`);

    const header = page.locator("header").filter({ has: page.getByRole("tablist", { name: "Brochure format" }) });
    const headerBox = await header.boundingBox();
    expect(headerBox, `${viewport.width}px header`).toBeTruthy();
    expect(await header.evaluate((node) => node.scrollWidth <= node.clientWidth + 1), `${viewport.width}px header overflow`).toBe(true);
    const titleBox = await header.locator("b").boundingBox();
    expect(titleBox, `${viewport.width}px title`).toBeTruthy();
    expect(titleBox!.width, `${viewport.width}px title stays visible`).toBeGreaterThan(64);
    const crumb = header.locator("div").first();
    const formatPill = header.getByRole("tablist", { name: "Brochure format" });
    const liveBadge = header.getByText("Live", { exact: true });
    const crumbBox = await crumb.boundingBox();
    const formatPillBox = await formatPill.boundingBox();
    const liveBox = await liveBadge.boundingBox();
    expect(crumbBox && formatPillBox && liveBox, `${viewport.width}px breadcrumb and format pill`).toBeTruthy();
    expect(formatPillBox!.x, `${viewport.width}px format pill sits right of the breadcrumb`).toBeGreaterThanOrEqual(crumbBox!.x + crumbBox!.width - 1);
    expect(liveBox!.x + liveBox!.width, `${viewport.width}px Live badge stays inside the breadcrumb`).toBeLessThanOrEqual(crumbBox!.x + crumbBox!.width + 1);
    expect(overlaps(liveBox!, formatPillBox!), `${viewport.width}px Live badge overlaps the format pill`).toBe(false);
    await assertFullyVisible(page, liveBadge, `${viewport.width}px Live`, viewport);

    for (const name of ["Saved", "Undo (⌘Z)", "Redo (⇧⌘Z)", "Fit to screen", "Desktop page", "Phone view"] as const) {
      const control = name === "Saved" ? page.getByRole("button", { name: "Saved" }) : page.getByRole("button", { name });
      await assertFullyVisible(page, control, `${viewport.width}px ${name}`, viewport);
    }

    const chapters = page.locator('[aria-label="Story chapters"]');
    await expect(chapters).toBeVisible();
    const chapterButtons = chapters.getByRole("button");
    const chapterCount = await chapterButtons.count();
    expect(chapterCount, `${viewport.width}px chapter buttons`).toBeGreaterThan(0);
    for (let i = 0; i < chapterCount; i += 1) {
      await assertNoTextOverflow(chapterButtons.nth(i), `${viewport.width}px chapter ${i + 1}`);
    }

    await page.locator("#pg").getByRole("heading", { name: "The water is on the balcony." }).click();
    const textBar = page.getByRole("toolbar", { name: "Text format" });
    await expect(textBar).toBeVisible();
    await assertNoTextOverflow(textBar, `${viewport.width}px text toolbar`);
    const textBox = await textBar.boundingBox();
    const chaptersBox = await chapters.boundingBox();
    const stageBox = await page.locator("[data-stage]").boundingBox();
    const railBox = await page.getByRole("complementary", { name: "Brochure tools" }).boundingBox();
    expect(textBox && chaptersBox && stageBox && railBox).toBeTruthy();
    expect(overlaps(textBox!, chaptersBox!), `${viewport.width}px text toolbar overlaps chapters`).toBe(false);
    expect(textBox!.x + textBox!.width, `${viewport.width}px text toolbar stays left of the right rail`).toBeLessThanOrEqual(railBox!.x + 1);
    expect(textBox!.x, `${viewport.width}px text toolbar stays in the stage`).toBeGreaterThanOrEqual(stageBox!.x - 1);
    expect(textBox!.y, `${viewport.width}px text toolbar stays in the stage`).toBeGreaterThanOrEqual(stageBox!.y - 1);

    await page.getByRole("button", { name: "Float freely" }).click();
    await expect(page.getByRole("toolbar", { name: "Text format" })).toBeVisible();
    await expect.poll(() => page.evaluate(() => localStorage.getItem("fs-formatbar-mode"))).toBe("float");
    const beforeDrag = await textBar.boundingBox();
    const grip = page.getByRole("button", { name: "Drag text toolbar" });
    const gripBox = await grip.boundingBox();
    expect(beforeDrag && gripBox, `${viewport.width}px drag handles`).toBeTruthy();
    await page.mouse.move(gripBox!.x + gripBox!.width / 2, gripBox!.y + gripBox!.height / 2);
    await page.mouse.down();
    await page.mouse.move(gripBox!.x + 90, gripBox!.y + 70, { steps: 8 });
    await page.mouse.up();
    await expect(page.getByRole("toolbar", { name: "Text format" })).toBeVisible();
    const afterDrag = await textBar.boundingBox();
    expect(afterDrag, `${viewport.width}px toolbar after drag`).toBeTruthy();
    expect(Math.abs(afterDrag!.x - beforeDrag!.x) + Math.abs(afterDrag!.y - beforeDrag!.y), `${viewport.width}px toolbar moved`).toBeGreaterThan(20);
    await page.getByRole("button", { name: "Dock to top" }).click();
    await expect(page.getByRole("toolbar", { name: "Text format" })).toBeVisible();
    await expect.poll(() => page.evaluate(() => localStorage.getItem("fs-formatbar-mode"))).toBe("docked");

    await page.keyboard.press("Escape");
    await expect(page.getByRole("toolbar", { name: "Text format" })).toHaveCount(0);

    await page.locator("#pg").getByRole("heading", { name: "The water is on the balcony." }).click();
    await expect(page.getByRole("toolbar", { name: "Text format" })).toBeVisible();
    await page.mouse.click(stageBox!.x + 72, stageBox!.y + 88);
    await expect(page.getByRole("toolbar", { name: "Text format" })).toHaveCount(0);

    await page.getByRole("tab", { name: "French fold" }).click();
    const fold = page.getByRole("toolbar", { name: "Fold sheet controls" });
    await expect(fold).toBeVisible();
    await expect(page.locator('[aria-label="Story chapters"]')).toHaveCount(0);
    await expect(fold.getByRole("button", { name: "Outside" })).toBeVisible();
    await expect(fold.getByRole("button", { name: "Inside" })).toBeVisible();
    await expect(fold.getByRole("button", { name: "Fold & Safe Zones" })).toBeVisible();
    await assertNoTextOverflow(fold, `${viewport.width}px fold pill`);
    await expect(page.getByText("11″ × 8.5″ · 2×2 quadrants · 0.125″ bleed")).toBeVisible();
    const foldBox = await fold.boundingBox();
    expect(foldBox, `${viewport.width}px fold box`).toBeTruthy();
    expect(foldBox!.y, `${viewport.width}px fold pill stays in the stage`).toBeGreaterThanOrEqual(stageBox!.y - 1);
  }
});
