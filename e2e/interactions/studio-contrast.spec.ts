import { expect, test, type Page } from "@playwright/test";
import { waitForStream } from "../stream";

const routes = [
  "/app/brochures",
  "/app/new",
  "/app/settings",
  "/app/billing",
  "/app/company",
  "/app/agent",
  "/app/brochures/local/edit",
] as const;

const themes = ["light", "dark"] as const;

type ContrastIssue = { label: string; ratio: number; need: number };

async function setTheme(page: Page, theme: (typeof themes)[number]) {
  await page.addInitScript((value) => {
    localStorage.setItem("fs-theme", value);
  }, theme);
}

async function ready(page: Page, path: string) {
  await page.goto(path);
  if (path === "/app/new") {
    await expect(page.getByRole("heading", { name: "What should we build?" })).toBeVisible();
  } else {
    await page.locator("[data-app-ready]").waitFor();
  }
  await expect(page.locator("[data-studio-top]")).toBeVisible();
  await waitForStream(page);
}

function contrastScript() {
  return () => {
    const parse = (value: string) => {
      const rgb = value.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);
      if (!rgb) return null;
      return { r: Number(rgb[1]), g: Number(rgb[2]), b: Number(rgb[3]), a: rgb[4] == null ? 1 : Number(rgb[4]) };
    };
    const lin = (channel: number) => {
      const c = channel / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    const lum = (color: { r: number; g: number; b: number }) => 0.2126 * lin(color.r) + 0.7152 * lin(color.g) + 0.0722 * lin(color.b);
    const over = (fg: { r: number; g: number; b: number; a: number }, bg: { r: number; g: number; b: number }) => ({
      r: fg.r * fg.a + bg.r * (1 - fg.a),
      g: fg.g * fg.a + bg.g * (1 - fg.a),
      b: fg.b * fg.a + bg.b * (1 - fg.a),
    });
    const painted = (node: Element) => {
      let current: Element | null = node;
      let acc = { r: 255, g: 255, b: 255, a: 0 };
      while (current) {
        const color = parse(getComputedStyle(current).backgroundColor);
        if (color && color.a > 0) {
          const next = over({ ...color }, acc.a === 0 ? { r: 255, g: 255, b: 255 } : acc);
          acc = { ...next, a: Math.min(1, acc.a + color.a * (1 - acc.a)) };
          if (acc.a >= 0.99) return acc;
        }
        current = current.parentElement;
      }
      return acc.a === 0 ? { r: 255, g: 255, b: 255, a: 1 } : acc;
    };
    const ratio = (fg: { r: number; g: number; b: number }, bg: { r: number; g: number; b: number }) => {
      const a = lum(fg);
      const b = lum(bg);
      const lighter = Math.max(a, b);
      const darker = Math.min(a, b);
      return (lighter + 0.05) / (darker + 0.05);
    };
    const visible = (node: Element) => {
      const rect = node.getBoundingClientRect();
      let current: Element | null = node;
      let opacity = 1;
      while (current) {
        if (current.getAttribute("aria-hidden") === "true") return false;
        const style = getComputedStyle(current);
        if (style.visibility === "hidden" || style.display === "none") return false;
        opacity *= Number(style.opacity);
        current = current.parentElement;
      }
      return rect.width > 1 && rect.height > 1 && opacity > 0.2;
    };
    const inBook = (node: Element) => Boolean(node.closest("#pg, article.bp, [data-kind], .bk"));
    const issues: { label: string; ratio: number; need: number }[] = [];
    const check = (node: Element, need: number) => {
      if (!visible(node) || inBook(node)) return;
      const style = getComputedStyle(node);
      const fg = parse(style.color);
      if (!fg) return;
      const bg = painted(node);
      const value = ratio(over(fg, bg), bg);
      if (value + 0.01 < need) {
        const label = (node.getAttribute("aria-label") || (node as HTMLElement).innerText || node.tagName).trim().replace(/\s+/g, " ").slice(0, 48);
        issues.push({ label, ratio: Number(value.toFixed(2)), need });
      }
    };
    for (const node of document.querySelectorAll("button, [role='tab'], h1, [aria-selected='true'], [aria-pressed='true'], [aria-current='true']")) {
      const icon = node instanceof HTMLButtonElement && !(node.innerText || "").trim();
      check(node, icon ? 3 : 4.5);
    }
    return issues;
  };
}

async function surfaceLuminance(page: Page, selector: string) {
  return page.locator(selector).first().evaluate((node) => {
    const parse = (value: string) => {
      const rgb = value.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)/);
      if (!rgb) return { r: 0, g: 0, b: 0 };
      return { r: Number(rgb[1]), g: Number(rgb[2]), b: Number(rgb[3]) };
    };
    const lin = (channel: number) => {
      const c = channel / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    const color = parse(getComputedStyle(node).backgroundColor);
    return 0.2126 * lin(color.r) + 0.7152 * lin(color.g) + 0.0722 * lin(color.b);
  });
}

for (const theme of themes) {
  for (const path of routes) {
    test(`${theme} contrast on ${path}`, async ({ page }, info) => {
      test.skip(info.project.name !== "desktop", "Contrast is checked on the desktop studio.");
      await setTheme(page, theme);
      await ready(page, path);
      const issues = (await page.evaluate(contrastScript())) as ContrastIssue[];
      expect(issues, issues.map((issue) => `${issue.label} ${issue.ratio}:1 < ${issue.need}`).join("; ")).toEqual([]);
    });

    test(`${theme} surfaces on ${path}`, async ({ page }, info) => {
      test.skip(info.project.name !== "desktop", "Surface luminance is checked on the desktop studio.");
      await setTheme(page, theme);
      await ready(page, path);
      const shell = await surfaceLuminance(page, "[data-studio]");
      const stage = await surfaceLuminance(page, "[data-stage]");
      const top = await surfaceLuminance(page, "[data-studio-top]");
      const folio = await surfaceLuminance(page, "[aria-label='Ask Folio']");
      if (theme === "dark") {
        expect(shell, `${path} dark shell`).toBeLessThan(0.1);
        expect(stage, `${path} dark stage`).toBeLessThan(0.1);
        expect(top, `${path} dark top bar`).toBeLessThan(0.1);
        expect(folio, `${path} dark Ask Folio`).toBeLessThan(0.1);
      } else {
        expect(shell, `${path} light shell`).toBeGreaterThan(0.8);
        expect(stage, `${path} light stage`).toBeGreaterThan(0.8);
        expect(top, `${path} light top bar`).toBeGreaterThan(0.8);
        expect(folio, `${path} light Ask Folio`).toBeGreaterThan(0.8);
      }
    });
  }
}

test("studio geometry at 1440x900", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "Geometry is the desktop studio.");
  await page.setViewportSize({ width: 1440, height: 900 });
  await setTheme(page, "light");

  await ready(page, "/app/new");
  const top = page.locator("[data-studio-top]");
  await expect(top).toBeVisible();
  expect((await top.boundingBox())?.height).toBe(54);
  await expect(top.getByText("Brochures")).toBeVisible();
  await expect(top.getByText("New brochure")).toBeVisible();
  await expect(top.getByText("Draft", { exact: true })).toBeVisible();
  const placeholder = await page.getByLabel("Address, listing link, or notes").getAttribute("placeholder");
  expect(placeholder ?? "").not.toMatch(/Lake Shore/i);

  const stage = page.locator("[data-stage]").first();
  expect(await stage.evaluate((node) => getComputedStyle(node).borderRadius)).toBe("20px");

  const folio = page.getByRole("complementary", { name: "Ask Folio" });
  const folioBox = await folio.boundingBox();
  expect(folioBox?.width).toBe(340);
  expect(900 - ((folioBox?.y ?? 0) + (folioBox?.height ?? 0))).toBeLessThanOrEqual(12);
  const composer = folio.locator("form");
  const composerBox = await composer.boundingBox();
  expect((folioBox?.y ?? 0) + (folioBox?.height ?? 0) - ((composerBox?.y ?? 0) + (composerBox?.height ?? 0))).toBeLessThanOrEqual(16);

  await ready(page, "/app/brochures");
  await expect(page.locator("[data-studio-top]")).toBeVisible();
  expect((await page.locator("[data-studio-top]").boundingBox())?.height).toBe(54);

  await ready(page, "/app/brochures/local/edit");
  await expect(page.locator("[data-studio-top]")).toBeVisible();
  expect((await page.locator("[data-studio-top]").boundingBox())?.height).toBe(54);
  const editFolio = page.getByRole("complementary", { name: "Ask Folio" });
  const editBox = await editFolio.boundingBox();
  expect(editBox?.width).toBe(340);
  expect(900 - ((editBox?.y ?? 0) + (editBox?.height ?? 0))).toBeLessThanOrEqual(12);
});
