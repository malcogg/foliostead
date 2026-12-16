import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { routes } from "./routes";

const SEL =
  "a[href], button, [role=tab], [role=switch], .tg, .chip, [data-pick] > *, tr.opt, [data-option]";

type Item = { i: number; vis: boolean; tag: string; text: string; href: string };
type Allow = { text?: string; reason?: string };

function collect(sel: string): Item[] {
  const vis = (el: Element) => {
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    return (
      rect.width > 0 &&
      rect.height > 0 &&
      style.visibility !== "hidden" &&
      style.display !== "none" &&
      !el.closest("[hidden]")
    );
  };
  const all = [...document.querySelectorAll(sel)];
  const uniq = all.filter(
    (el) =>
      !all.some(
        (other) => other !== el && other.contains(el) && other.matches(sel) && !other.matches("[data-pick]"),
      ),
  );
  return uniq.map((el, i) => ({
    i,
    vis: vis(el),
    tag: el.tagName.toLowerCase(),
    text: (el.getAttribute("aria-label") || (el as HTMLElement).innerText || el.getAttribute("title") || "")
      .trim()
      .replace(/\s+/g, " ")
      .slice(0, 48),
    href: el.getAttribute("href") || "",
  }));
}

function arm() {
  const win = window as Window & { __m?: number; __mo?: MutationObserver };
  win.__m = 0;
  win.__mo?.disconnect();
  win.__mo = new MutationObserver((list) => {
    win.__m = (win.__m || 0) + list.length;
  });
  win.__mo.observe(document.documentElement, {
    subtree: true,
    childList: true,
    attributes: true,
    characterData: true,
  });
}

function mark([sel, index]: [string, number]) {
  const all = [...document.querySelectorAll(sel)];
  const uniq = all.filter(
    (el) =>
      !all.some(
        (other) => other !== el && other.contains(el) && other.matches(sel) && !other.matches("[data-pick]"),
      ),
  );
  const el = uniq[index];
  if (!el) return false;
  el.setAttribute("data-qa", "1");
  return true;
}

function mutations() {
  return (window as Window & { __m?: number }).__m || 0;
}

function toastId() {
  return document.querySelector("[data-testid=toast]")?.getAttribute("data-id") || "";
}

test.describe("click crawl", () => {
  for (const route of routes) {
    test(route.path, async ({ page }) => {
      test.setTimeout(120_000);
      const allow = JSON.parse(readFileSync("e2e/allowlist.json", "utf8")) as Allow[];
      for (const entry of allow) {
        expect(entry.reason?.trim(), "allowlist entry needs a reason").toBeTruthy();
      }
      const result = await crawl(page, route.path, allow);
      expect(result.dead, result.dead.join("\n")).toEqual([]);
      expect(result.errors, result.errors.join("\n")).toEqual([]);
      expect(result.broken, result.broken.join("\n")).toEqual([]);
    });
  }
});

async function crawl(page: Page, path: string, allow: Allow[]) {
  const dead: string[] = [];
  const errors: string[] = [];
  const broken: string[] = [];
  let popups = 0;
  let downloads = 0;
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text().slice(0, 200));
  });
  page.on("pageerror", (error) => errors.push(`pageerror: ${String(error).slice(0, 200)}`));
  page.on("popup", () => {
    popups += 1;
  });
  page.on("download", () => {
    downloads += 1;
  });
  page.on("response", (response) => {
    const type = response.request().resourceType();
    if (response.status() < 400) return;
    if (!["document", "script", "stylesheet", "image"].includes(type)) return;
    if (response.url().endsWith("/favicon.ico")) return;
    broken.push(`${response.status()} ${response.url()}`);
  });

  async function load() {
    await page.goto(path, { waitUntil: "load" });
    if (path === "/kit") await page.locator("aside[data-ready=true]").waitFor({ state: "attached" });
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => localStorage.clear());
  }

  await load();
  await page.evaluate(arm);
  await page.waitForTimeout(400);
  if ((await page.evaluate(mutations)) > 0) errors.push("page mutates while idle");

  const items = await page.evaluate(collect, SEL);
  for (const item of items) {
    if (!sameUrl(page.url(), path)) await load();
    let current = await page.evaluate(collect, SEL);
    if (item.i >= current.length || !current[item.i]?.vis) {
      await load();
      current = await page.evaluate(collect, SEL);
      if (item.i >= current.length || !current[item.i]?.vis) continue;
    }
    const desc = current[item.i];
    await page.evaluate(() => {
      document.querySelectorAll("[data-qa]").forEach((el) => el.removeAttribute("data-qa"));
    });
    const marked = await page.evaluate(mark, [SEL, item.i] as [string, number]);
    if (!marked) continue;
    const toastBefore = await page.evaluate(toastId);
    const popupsBefore = popups;
    const downloadsBefore = downloads;
    const urlBefore = page.url();
    await page.keyboard.press("Escape");
    await page.evaluate(arm);
    const target = page.locator("[data-qa='1']").first();
    try {
      await target.click({ timeout: 1500 });
    } catch {
      await page.evaluate(() => {
        const el = document.querySelector("[data-qa]");
        el?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window }));
      });
    }
    await page.waitForTimeout(350);
    let navigated = !sameUrl(page.url(), urlBefore);
    let changed = 0;
    let toastNow = "";
    if (!navigated) {
      try {
        changed = await page.evaluate(mutations);
        toastNow = await page.evaluate(toastId);
      } catch {
        navigated = true;
      }
    }
    const toasted = Boolean(toastNow) && toastNow !== toastBefore;
    const acted = navigated || changed > 0 || toasted || popups > popupsBefore || downloads > downloadsBefore;
    const allowed = allow.some((entry) => entry.text && desc.text.includes(entry.text));
    if (!acted && !allowed) dead.push(`${desc.tag} "${desc.text}" ${desc.href}`.trim());
  }
  return { dead, errors, broken: [...new Set(broken)] };
}

function sameUrl(left: string, right: string) {
  const a = new URL(left, "http://127.0.0.1");
  const b = new URL(right, "http://127.0.0.1");
  return a.pathname === b.pathname && a.search === b.search && a.hash === b.hash;
}
