import { expect, test, type Page } from "@playwright/test";
import { BOOK_DESIGNS } from "../src/lib/brochure-designs";
import { BOOK_FORMATS } from "../src/lib/brochure-formats";
import { matrixDraft } from "../src/lib/brochure-matrix-fixture";
import { pagesFromDraft } from "../src/lib/editor-pages";
import { liveBookHtml } from "../src/lib/live-book-html";

async function openBook(page: Page, html: string) {
  await page.goto("/pricing");
  await page.setContent(html, { waitUntil: "domcontentloaded" });
  await page.addStyleTag({
    content: "*,*::before,*::after{transition:none!important;animation:none!important}",
  });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(async () => {
    await Promise.all(
      [...document.images].map(
        (img) =>
          img.complete ||
          new Promise((resolve) => {
            img.addEventListener("load", resolve, { once: true });
            img.addEventListener("error", resolve, { once: true });
          }),
      ),
    );
  });
  await page.evaluate(() => window.dispatchEvent(new Event("resize")));
}

async function assertBook(page: Page) {
  const report = await page.evaluate(() => {
    const parse = (value: string) => {
      const rgb = value.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])] as const;
      return null;
    };
    const channel = (value: number) => {
      const next = value / 255;
      return next <= 0.03928 ? next / 12.92 : ((next + 0.055) / 1.055) ** 2.4;
    };
    const lum = (rgb: readonly [number, number, number]) =>
      0.2126 * channel(rgb[0]) + 0.7152 * channel(rgb[1]) + 0.0722 * channel(rgb[2]);
    const contrast = (fg: string, bg: string) => {
      const a = parse(fg);
      const b = parse(bg);
      if (!a || !b) return 0;
      const lighter = Math.max(lum(a), lum(b));
      const darker = Math.min(lum(a), lum(b));
      return (lighter + 0.05) / (darker + 0.05);
    };
    const laidOut = (el: HTMLElement) => {
      for (let node: HTMLElement | null = el; node; node = node.parentElement) {
        const style = getComputedStyle(node);
        if (style.display === "none" || style.visibility === "hidden") return false;
      }
      return el.getBoundingClientRect().width > 0;
    };
    const pages = [...document.querySelectorAll<HTMLElement>(".pg")].filter(laidOut);
    const issues: string[] = [];
    if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) {
      issues.push("horizontal overflow");
    }
    for (const article of pages) {
      const box = article.getBoundingClientRect();
      const foot = article.querySelector(".pg-foot");
      if (foot) {
        const footBox = foot.getBoundingClientRect();
        if (footBox.bottom > box.bottom + 1.5) issues.push("clipped footer");
      }
      for (const node of article.querySelectorAll<HTMLElement>(
        ".pg-kicker, .pg-body, .pg-head, .pg-foot, .pg-stat-label, figcaption",
      )) {
        if (!node.textContent?.trim()) continue;
        const style = getComputedStyle(node);
        const paper = getComputedStyle(article).backgroundColor;
        if (node.tagName === "FIGCAPTION") continue;
        const bg = node.classList.contains("pg-kicker") ? style.backgroundColor : paper;
        const ratio = contrast(style.color, bg === "rgba(0, 0, 0, 0)" ? paper : bg);
        if (ratio < 4.5) issues.push(`contrast ${ratio.toFixed(2)} on ${node.className || node.tagName}`);
      }
      const layout = article.dataset.layout;
      if (layout === "gallery" || layout === "plan") {
        for (const figure of article.querySelectorAll("figure")) {
          if (figure.offsetHeight < 120) issues.push(`${layout} photo ${figure.offsetHeight}px`);
        }
      }
      if (layout === "hero" || layout === "bleed") {
        if (article.querySelectorAll("img").length !== 1) issues.push(`${layout} photo count`);
      }
      if (layout === "cover" && article.querySelectorAll("img").length < 1) issues.push("cover photo count");
      if (layout === "back") {
        const heading = article.querySelector(".pg-heading")?.textContent ?? "";
        const text = article.textContent ?? "";
        if (!heading.includes("Matthew Pfohl") && !heading.includes("Active Life") && !heading.includes("See it in person") && !text.includes("Matthew Pfohl") && !text.includes("Active Life")) {
          issues.push("back identity");
        }
      }
    }
    for (const img of document.images) {
      if (!img.getAttribute("src") || img.naturalWidth === 0) issues.push(`broken image ${img.getAttribute("src")}`);
    }
    for (const figure of document.querySelectorAll("figure")) {
      if (!figure.querySelector("img")) issues.push("empty photo frame");
    }
    return issues;
  });
  expect(report, report.join("; ")).toEqual([]);
}

async function assertFormatSheet(page: Page, format: string) {
  const issues = await page.evaluate((kind) => {
    const found: string[] = [];
    if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) found.push("horizontal overflow");
    const sheet = document.querySelector<HTMLElement>(`[data-format="${kind}"]`);
    if (!sheet) found.push("missing format sheet");
    const cover = document.querySelector("[data-cover=true]");
    if (kind !== "single" && kind !== "flipbook" && !cover) found.push("cover is not on the front");
    for (const img of document.images) {
      if (!img.getAttribute("src") || img.naturalWidth === 0) found.push(`broken image ${img.getAttribute("src")}`);
    }
    for (const frame of document.querySelectorAll(".ps-ph")) {
      if (!frame.querySelector("img")) found.push("empty photo frame");
    }
    return found;
  }, format);
  expect(issues, issues.join("; ")).toEqual([]);
}

test.describe("brochure matrix", () => {
  test.setTimeout(60_000);

  for (const format of BOOK_FORMATS) {
    for (const design of BOOK_DESIGNS) {
      test(`${format.id} ${design.id}`, async ({ page }) => {
        const draft = matrixDraft(format.id, design.id, true);
        await openBook(page, liveBookHtml({ slug: "matrix-slug", draft, pages: draft.pages }));
        await assertBook(page);

        if (format.id === "flipbook") return;
        await assertFormatSheet(page, format.id);
        if (format.id !== "single") {
          await page.getByRole("button", { name: "Inside" }).click();
          const inside = await page.evaluate((kind) => {
            const sheet = document.querySelector(`[data-format="${kind}"][data-side="inside"]`);
            return sheet ? "" : "inside sheet missing";
          }, format.id);
          expect(inside).toBe("");
        }
      });
    }
  }

  test("back layout without brand images", async ({ page }) => {
    const draft = matrixDraft("flipbook", "editorial", false);
    const pages = pagesFromDraft({ ...draft, pages: [] });
    await openBook(page, liveBookHtml({ slug: "matrix-slug", draft: { ...draft, pages }, pages }));
    const backs = page.locator('.pg[data-layout="back"]');
    expect(await backs.count()).toBeGreaterThan(0);
    for (const back of await backs.all()) {
      expect(await back.locator("img").count()).toBeGreaterThan(0);
      await expect(back).toContainText("Matthew Pfohl");
      await expect(back).toContainText("Active Life Properties");
    }
  });

  test("back layout with brand images", async ({ page }) => {
    const draft = matrixDraft("flipbook", "heritage", true);
    const pages = pagesFromDraft({ ...draft, pages: [] });
    await openBook(page, liveBookHtml({ slug: "matrix-slug", draft: { ...draft, pages }, pages }));
    const backs = page.locator('.pg[data-layout="back"]');
    expect(await backs.count()).toBeGreaterThan(0);
    for (const back of await backs.all()) {
      expect(await back.locator("img").count()).toBeGreaterThanOrEqual(2);
      for (const img of await back.locator("img").all()) {
        expect(await img.evaluate((node: HTMLImageElement) => Boolean(node.getAttribute("src")) && node.naturalWidth > 0)).toBe(
          true,
        );
      }
    }
  });

  test("back layout drops brand images that are not listing photos", async ({ page }) => {
    const draft = matrixDraft("flipbook", "coastal", false);
    draft.brand.logoSrc = "/assets/brand/active-life.webp";
    draft.brand.headshotSrc = "/assets/agents/matthew.webp";
    const pages = pagesFromDraft({ ...draft, pages: [] });
    await openBook(page, liveBookHtml({ slug: "matrix-slug", draft: { ...draft, pages }, pages }));
    const backs = page.locator('.pg[data-layout="back"]');
    expect(await backs.count()).toBeGreaterThan(0);
    for (const back of await backs.all()) {
      await expect(back.locator('img[src*="/assets/agents/"]')).toHaveCount(0);
      await expect(back.locator('img[src*="/assets/brand/"]')).toHaveCount(0);
    }
  });
});
