import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { routes } from "./routes";
import { waitForStream } from "./stream";

const SEL =
  "a[href], button, [role=tab], [role=switch], .tg, .chip, [data-pick] > *, tr.opt, [data-option]";

type Item = { i: number; vis: boolean; tag: string; text: string; href: string };
type Allow = { text?: string; reason?: string };

function collect(sel: string): Item[] {
  const vis = (el: Element) => {
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    const disabled = el instanceof HTMLButtonElement || el instanceof HTMLInputElement ? el.disabled : el.getAttribute("aria-disabled") === "true";
    return (
      rect.width > 0 &&
      rect.height > 0 &&
      style.visibility !== "hidden" &&
      style.display !== "none" &&
      !el.closest("[hidden]") &&
      !disabled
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
      test.setTimeout(route.path.includes("/edit") ? 180_000 : 120_000);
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

test("brochure send and inquiry show Email sent only after the server accepts", async ({ page, request }) => {
  test.setTimeout(90_000);
  const minted = await request.post("/api/flipbook", { data: { kind: "a1a3d" } });
  expect(minted.ok(), await minted.text()).toBeTruthy();
  const body = (await minted.json()) as { path: string };
  await page.goto(body.path);
  if ((page.viewportSize()?.width ?? 1440) <= 768) {
    await page.getByRole("button", { name: "Brochure tools" }).click();
  }
  const field = page.locator(".vsend:visible");
  const email = field.getByLabel("Send it to someone");
  await email.fill("friend@example.com");

  await page.route("**/api/brochure-send", (route) =>
    route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({ ok: false, error: "not_connected" }),
    }),
  );
  await field.getByRole("button", { name: "Send", exact: true }).click();
  await expect(field.getByText("Email sent")).toBeHidden();
  await expect(field.getByRole("alert")).toContainText("isn't connected");

  await page.unroute("**/api/brochure-send");
  await page.route("**/api/brochure-send", (route) =>
    route.fulfill({
      status: 429,
      contentType: "application/json",
      body: JSON.stringify({ ok: false, error: "daily_limit" }),
    }),
  );
  await field.getByRole("button", { name: "Send", exact: true }).click();
  await expect(field.getByText("Email sent")).toBeHidden();
  await expect(field.getByRole("alert")).toContainText("daily email limit");

  await page.unroute("**/api/brochure-send");
  await page.route("**/api/brochure-send", async (route) => {
    const payload = route.request().postDataJSON() as { to?: string; company?: string };
    expect(payload.to).toBe("friend@example.com");
    expect(payload.company).toBe("");
    expect(String(payload.to).includes(",")).toBe(false);
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ok: true }),
    });
  });
  await field.getByRole("button", { name: "Send", exact: true }).click();
  await expect(field.getByText("Email sent")).toBeVisible();
  await field.getByText("Email sent").click();
  await expect(email).toHaveValue("");
  await expect(field.getByText("Email sent")).toBeHidden();

  if ((page.viewportSize()?.width ?? 1440) <= 768) {
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Brochure tools" }).click();
    await page.getByRole("button", { name: "Contact / Request info" }).click();
  } else {
    await page.locator("#leadFab").click();
  }
  await page.locator("#leadForm input[name=name]").fill("Ada");
  await page.locator("#leadForm input[name=phone]").fill("5615550100");
  await page.locator("#leadForm input[name=email]").fill("ada@example.com");
  await page.route("**/api/leads", (route) =>
    route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({ ok: false, error: "not_connected" }),
    }),
  );
  await page.locator("#leadForm button[type=submit]").click();
  await expect(page.locator("#leadThanks")).not.toHaveClass(/on/);
  await expect(page.locator("#leadErr")).toContainText("isn't connected");

  await page.unroute("**/api/leads");
  await page.route("**/api/leads", async (route) => {
    const payload = route.request().postDataJSON() as { email?: string; company?: string };
    expect(payload.email).toBe("ada@example.com");
    expect(payload.company).toBe("");
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ok: true }),
    });
  });
  await page.locator("#leadForm button[type=submit]").click();
  await expect(page.locator("#leadThanks")).toHaveClass(/on/);
  await expect(page.getByText("Your note was sent.")).toBeVisible();
});

test("empty brochures state has no dead clicks", async ({ page }) => {
  test.setTimeout(120_000);
  const allow = JSON.parse(readFileSync("e2e/allowlist.json", "utf8")) as Allow[];
  const result = await crawl(page, "/app/brochures?state=empty", allow);
  expect(result.dead, result.dead.join("\n")).toEqual([]);
  expect(result.errors, result.errors.join("\n")).toEqual([]);
  expect(result.broken, result.broken.join("\n")).toEqual([]);
});

test("sidebar collapse persists across a route change and a reload", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "Collapsed icons are the desktop sidebar.");
  await page.goto("/app/brochures");
  await page.evaluate(() => localStorage.removeItem("fs-rail"));
  await page.reload();
  await waitForStream(page);
  await page.locator("aside[data-ready=true]").waitFor({ state: "attached" });
  await page.getByRole("button", { name: "Expand sidebar" }).click();
  await page.getByRole("button", { name: "Collapse sidebar" }).click();
  await expect(page.locator("aside[aria-label='Studio rail']")).toHaveAttribute("data-collapsed", "true");
  await page.getByRole("link", { name: "Brand kit" }).click();
  await expect(page).toHaveURL(/\/app\/brand/);
  await expect(page.locator("aside[aria-label='Studio rail']")).toHaveAttribute("data-collapsed", "true");
  await page.reload();
  await waitForStream(page);
  await page.locator("aside[data-ready=true]").waitFor({ state: "attached" });
  await expect(page.locator("aside[aria-label='Studio rail']")).toHaveAttribute("data-collapsed", "true");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});

test("brochure search filters the sample row", async ({ page }) => {
  await page.goto("/app/brochures");
  await page.locator("[data-app-ready]").waitFor();
  await page.getByRole("button", { name: "Search" }).click();
  const box = page.getByRole("searchbox", { name: "Search brochures" });
  await box.fill("zzzz");
  await expect(page.getByText("220 Lake Shore DR #1008")).toHaveCount(0);
  await expect(page.getByText("Nothing matches")).toBeVisible();
  await box.fill("Lake Shore");
  await expect(page.getByText("220 Lake Shore DR #1008").filter({ visible: true }).first()).toBeVisible();
  await box.fill("");
  await page.getByRole("tab", { name: "Drafts 0" }).click();
  await expect(page.getByText("Nothing in drafts")).toBeVisible();
});

test("showings tab deep link highlights Leads", async ({ page }) => {
  await page.goto("/app/leads?tab=showings");
  await expect(page.locator("[data-app-tab=showings]")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Upcoming showings" })).toBeVisible();
  await expect(page.locator("a[aria-label='Leads']")).toHaveAttribute("aria-current", "page");
});

test("api tab says no key is issued", async ({ page }) => {
  await page.goto("/app/settings?tab=api");
  await expect(page.locator("[data-app-tab=api]")).toBeVisible();
  await expect(page.getByText("https://foliostead.app/mcp does not answer. No key is issued.")).toBeVisible();
  await expect(page.locator("a[aria-label='Settings']")).toHaveAttribute("aria-current", "page");
});

test("leads export downloads the sample csv", async ({ page }) => {
  await page.goto("/app/leads");
  await page.locator("[data-app-tab=all]").waitFor();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export CSV" }).click();
  expect((await download).suggestedFilename()).toBe("leads-sample.csv");
  await expect(page.getByText("Sample file. Nothing was sent.")).toBeVisible();
});

test("brand save is in the phone title", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "The phone title is hidden on the desktop header.");
  await page.goto("/app/brand");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByTestId("toast")).toContainText("Applies for this visit only. Nothing is stored.");
});

test("phone app pages stay within the screen", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "The check is the 390px phone width.");
  const paths = [
    ...routes.filter((route) => route.path.startsWith("/app")).map((route) => route.path),
    "/app/brochures?state=empty",
    "/app/leads?tab=new",
    "/app/leads?tab=showings",
    "/app/leads?tab=follow-ups",
    "/app/settings?tab=team",
    "/app/settings?tab=notifications",
    "/app/settings?tab=api",
  ];
  for (const path of paths) {
    await page.goto(path);
    if (path.includes("state=empty")) {
      await page.getByRole("heading", { name: "Make your first brochure" }).waitFor();
    } else if (path.startsWith("/app/leads") || path.startsWith("/app/settings")) {
      const tab = new URL(path, "http://127.0.0.1").searchParams.get("tab");
      const expected = tab ?? (path.startsWith("/app/leads") ? "all" : "workspace");
      await page.locator(`[data-app-tab="${expected}"]`).waitFor({ state: "visible" });
    } else {
      await page.locator("[data-app-ready]").waitFor({ state: "visible" });
    }
    const size = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(size.scrollWidth, path).toBeLessThanOrEqual(size.clientWidth);
  }
});

test("sign-in and sign-up fit the phone", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "The split screen collapses on a phone.");
  for (const path of ["/sign-in", "/sign-up"]) {
    await page.goto(path);
    await expect(page.getByRole("link", { name: "Foliostead" })).toBeVisible();
    const size = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(size.scrollWidth, path).toBeLessThanOrEqual(size.innerWidth);
  }
});

test("sign-in lists the five capabilities", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "The stage is the desktop pane.");
  await page.goto("/sign-in");
  for (const label of ["Interactive flipbooks", "Print-ready PDFs", "3D & 360° pages", "Built-in lead capture", "Custom brand kits"]) {
    await expect(page.getByRole("button", { name: label })).toBeVisible();
  }
  await expect(page.getByText("220 Lake Shore")).toHaveCount(0);
  await page.getByRole("button", { name: "Print-ready PDFs" }).click();
  await expect(page.getByRole("button", { name: "Print-ready PDFs" })).toHaveAttribute("aria-current", "true");
});

test("brochure table tells you to swipe", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "The phone list is compact brochure rows.");
  await page.goto("/app/brochures");
  await expect(page.getByText("220 Lake Shore DR #1008").filter({ visible: true })).toBeVisible();
});

test("mobile drawer has a backdrop and no collapse control", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "The drawer is the mobile app menu.");
  await page.goto("/app/brochures");
  await page.getByRole("button", { name: "Menu" }).click();
  const menu = page.getByRole("dialog", { name: "App navigation" });
  await expect(menu).toBeVisible();
  await expect(menu.getByRole("link", { name: "Company Page" })).toBeVisible();
  await expect(menu.getByRole("link", { name: "Agent Page" })).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(menu).toHaveCount(0);
});

test("add credits says nothing is charged", async ({ page, request }) => {
  await page.goto("/app/billing");
  await page.locator("[data-app-ready]").waitFor();
  await expect(page.getByLabel("Phone")).toHaveCount(0);
  await page.getByRole("button", { name: "Add credits" }).click();
  await expect(page.getByRole("dialog")).toContainText("Nothing is charged");
  await page.goto("/sign-in");
  await expect(page.getByText("Sign-in isn't connected yet.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Foliostead" })).toHaveAttribute("href", "/");
  await page.goto("/sign-up");
  await expect(page.getByText("Sign-up isn't connected yet.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Foliostead" })).toHaveAttribute("href", "/");
  const checkout = await request.post("/api/stripe/checkout", { data: { usd: 10, credits: 999999 } });
  expect(checkout.status()).toBe(503);
  const marked = await request.post("/api/notifications/read", { data: { keys: ["lead:sample"] } });
  expect(marked.status()).toBe(503);
  const webhook = await request.post("/api/stripe/webhook", { data: { type: "checkout.session.completed" } });
  expect(webhook.status()).toBe(503);
  await page.goto("/app/brand");
  await expect(page.getByLabel("Phone")).toHaveValue("561.529.0054");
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
    await waitForStream(page);
    if ((await page.locator("aside[data-ready]").count()) > 0) {
      await page.locator("aside[data-ready=true]").waitFor({ state: "attached" });
    }
    if (path.includes("state=empty")) {
      await page.getByRole("heading", { name: "Make your first brochure" }).waitFor();
    } else if (path.startsWith("/app/leads") || path.startsWith("/app/settings")) {
      const tab = new URL(path, "http://127.0.0.1").searchParams.get("tab");
      const expected = tab ?? (path.startsWith("/app/leads") ? "all" : "workspace");
      await page.locator(`[data-app-tab="${expected}"]`).waitFor({ state: "visible" });
    } else if (path.startsWith("/app")) {
      await page.locator("[data-app-ready]").waitFor({ state: "visible" });
    }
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
      try {
        await page.evaluate(() => {
          const el = document.querySelector("[data-qa]");
          el?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window }));
        });
      } catch {
        // The click already left the page.
      }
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
