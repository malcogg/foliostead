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

async function showFolds(page: Page) {
  await page.addStyleTag({
    content: ".fold-stage{display:flex!important}.ctrl.fold-desk{display:flex!important}",
  });
  await page.locator(".fold:not([hidden])").scrollIntoViewIfNeeded();
  await page.evaluate(() => window.dispatchEvent(new Event("resize")));
}

async function assertUnfoldedSheet(page: Page, kind: string) {
  const unfolded = await page.evaluate((format) => {
    const fold = document.querySelector<HTMLElement>(".fold.open:not([hidden])");
    if (!fold) return ["fold did not unfold"];
    const issues: string[] = [];
    const viewH = window.innerHeight;
    const viewW = window.innerWidth;
    for (const panel of fold.querySelectorAll<HTMLElement>(".panel")) {
      const box = panel.getBoundingClientRect();
      if (box.width < 8 || box.height < 8) issues.push("empty panel");
      if (box.bottom > viewH + 1 || box.right > viewW + 1 || box.top < -1 || box.left < -1) {
        issues.push("panel clipped");
      }
      const pageEl = panel.querySelector<HTMLElement>(".pg");
      if (!pageEl) {
        issues.push("blank panel");
        continue;
      }
      const pageBox = pageEl.getBoundingClientRect();
      if (pageBox.bottom > viewH + 1) issues.push("page clipped");
      if (
        (format === "gatefold" || format === "double-gatefold") &&
        pageBox.height < box.height * 0.85
      ) {
        issues.push("dead vertical gap");
      }
    }
    if (format === "french" && fold.querySelectorAll(".panel").length === 4) {
      const boxes = [...fold.querySelectorAll<HTMLElement>(".panel")].map((panel) => panel.getBoundingClientRect());
      const top = Math.min(...boxes.map((box) => box.top));
      const bottom = Math.max(...boxes.map((box) => box.bottom));
      if (bottom - top > viewH) issues.push("french 2x2 taller than viewport");
    }
    return issues;
  }, kind);
  expect(unfolded, unfolded.join("; ")).toEqual([]);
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

        await showFolds(page);
        const folded = await page.evaluate(() => {
          const fold = document.querySelector<HTMLElement>(".fold:not([hidden])");
          if (!fold) return "missing fold";
          const box = fold.getBoundingClientRect();
          const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
          return hit?.closest("[data-cover=true]") ? "" : "cover is not on top";
        });
        expect(folded).toBe("");

        const sheets = await page.locator(".fold").count();
        for (let sheet = 0; sheet < sheets; sheet += 1) {
          if (sheet > 0) await page.locator("#fold-next").click();
          await page.locator(".fold:not([hidden])").scrollIntoViewIfNeeded();
          await page.locator("#unfold").click();
          await page.evaluate(() => window.dispatchEvent(new Event("resize")));
          await assertUnfoldedSheet(page, format.id);
          await page.locator("#refold").click();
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
