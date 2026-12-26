import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { waitForStream } from "../stream";
import { masksFor } from "./masks";

function pngSize(name: string) {
  const buf = readFileSync(path.join("e2e", "visual", ".cropped", name));
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

async function settle(page: Page) {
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
}

/** Logs the exact differing-pixel ratio, then fails above 1% or on a size mismatch. */
async function compare(
  target: Page | Locator,
  name: string,
  route: string,
  viewport: string,
  options?: { fullPage?: boolean },
) {
  const masks = masksFor(route);
  const maskNote = masks.length ? masks.map((mask) => `${mask.selector} (${mask.reason})`).join("; ") : "none";
  const page = "goto" in target ? target : target.page();
  try {
    await expect(target).toHaveScreenshot(name, {
      maxDiffPixelRatio: 0,
      fullPage: options?.fullPage,
      mask: masks.map((mask) => page.locator(mask.selector)),
    });
    const size = pngSize(name);
    console.log(`VISUAL ${route} ${viewport} ${name} pixels=0 ratio=0 masks=${maskNote} size=${size.width}x${size.height}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const count = Number(message.match(/(\d+) pixels/)?.[1]);
    const sizeMismatch = message.includes("Expected an image");
    if (!Number.isFinite(count) || sizeMismatch) {
      console.log(`VISUAL ${route} ${viewport} ${name} FAIL masks=${maskNote} ${message.split("\n")[0]}`);
      throw error;
    }
    const size = pngSize(name);
    const ratio = count / (size.width * size.height);
    console.log(
      `VISUAL ${route} ${viewport} ${name} pixels=${count} ratio=${ratio.toFixed(8)} masks=${maskNote} size=${size.width}x${size.height}`,
    );
    if (ratio > 0.01) throw error;
  }
}

test.beforeEach(async ({ page }, info) => {
  if (/ (light|dark)$/.test(info.title)) return;
  const theme = info.title.includes("editor") || info.title.includes("app-editor") ? "dark" : "light";
  await page.addInitScript((value) => {
    localStorage.setItem("fs-theme", value);
  }, theme);
});

test("home", async ({ page }, info) => {
  await page.goto("/?shot=1");
  await settle(page);
  const viewport = info.project.name;
  await compare(page, viewport === "mobile" ? "home-mobile.png" : "home-desktop.png", "/", viewport, { fullPage: true });
});

test("kit", async ({ page }, info) => {
  await page.goto("/kit");
  await page.evaluate(() => localStorage.removeItem("fs-side"));
  await page.reload();
  await waitForStream(page);
  await page.locator("aside[data-ready=true]").waitFor({ state: "attached" });
  await settle(page);
  const viewport = info.project.name;
  await compare(page, viewport === "mobile" ? "kit-mobile.png" : "kit-desktop.png", "/kit", viewport);
});

test("pricing", async ({ page }, info) => {
  await page.goto("/pricing");
  await settle(page);
  const viewport = info.project.name;
  await compare(page.locator("#screen"), viewport === "mobile" ? "00c-pricing-mobile.png" : "00c-pricing-desktop.png", "/pricing", viewport);
});

test("pricing quote", async ({ page }, info) => {
  await page.goto("/pricing#quote");
  await settle(page);
  const viewport = info.project.name;
  await compare(page.locator("#quote"), viewport === "mobile" ? "pricing-quote-mobile.png" : "pricing-quote-desktop.png", "/pricing#quote", viewport);
});

test("capture guide", async ({ page }, info) => {
  await page.goto("/capture-guide");
  await settle(page);
  const viewport = info.project.name;
  await compare(
    page.locator("#screen"),
    viewport === "mobile" ? "00b-capture-guide-mobile.png" : "00b-capture-guide-desktop.png",
    "/capture-guide",
    viewport,
  );
});

const appShots = [
  { path: "/app/brochures", name: "app-brochures" },
  { path: "/app/brochures/local/edit", name: "app-editor" },
  { path: "/app/brochures?state=empty", name: "app-brochures-empty" },
  { path: "/app/brand", name: "app-brand" },
  { path: "/app/billing", name: "app-billing" },
  { path: "/app/leads", name: "app-leads" },
  { path: "/app/analytics", name: "app-analytics" },
  { path: "/app/3d-jobs", name: "app-3d-jobs" },
  { path: "/app/settings", name: "app-settings" },
  { path: "/app/notifications", name: "app-notifications" },
  { path: "/app/company", name: "app-company" },
  { path: "/app/agent", name: "app-agent" },
] as const;

const tabShots = [
  { path: "/app/leads?tab=new", name: "app-leads-new" },
  { path: "/app/leads?tab=showings", name: "app-leads-showings" },
  { path: "/app/leads?tab=follow-ups", name: "app-leads-follow-ups" },
  { path: "/app/settings?tab=team", name: "app-settings-team" },
  { path: "/app/settings?tab=notifications", name: "app-settings-notifications" },
  { path: "/app/settings?tab=api", name: "app-settings-api" },
] as const;

async function appReady(page: Page, path: string) {
  const url = new URL(path, "http://127.0.0.1");
  const tab = url.searchParams.get("tab");
  if (path.startsWith("/app/leads") || path.startsWith("/app/settings")) {
    const expected = tab ?? (path.startsWith("/app/leads") ? "all" : "workspace");
    await expect(page.locator(`[data-app-tab="${expected}"]`)).toBeVisible();
  } else {
    const marker = path.includes("state=empty")
      ? page.getByRole("heading", { name: "Make your first brochure" })
      : path.includes("/edit")
        ? page.locator("#pg, [data-format=single]").getByText("The water is on the balcony.").first()
        : path.includes("/brand")
        ? page.getByLabel("Phone")
        : path.includes("/billing")
          ? page.getByRole("heading", { name: "Add credits" })
          : path.includes("/analytics")
            ? page.getByText("Views", { exact: true }).first()
            : path.includes("/3d-jobs")
              ? page.getByText("Running", { exact: true }).first()
                : path.includes("/notifications")
                ? page.getByRole("button", { name: "Mark read" })
                : path.includes("/company")
                  ? page.getByRole("button", { name: "Generate with Folio" })
                  : path.includes("/agent")
                    ? page.getByRole("button", { name: "Auto-fill with Folio" })
                    : page.getByText("220 Lake Shore DR #1008").filter({ visible: true }).first();
    await expect(marker).toBeVisible();
  }
  await waitForStream(page);
  await settle(page);
}

for (const shot of appShots) {
  test(shot.name, async ({ page }, info) => {
    const viewport = info.project.name;
    await page.addInitScript(() => localStorage.setItem("fs-rail", "expanded"));
    await page.goto(shot.path);
    await appReady(page, shot.path);
    await compare(page, `${shot.name}-${viewport}.png`, shot.path, viewport, { fullPage: true });
  });

  test(`${shot.name} collapsed`, async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "Collapsed icons are the desktop sidebar.");
    test.skip(shot.path.includes("/edit"), "The editor is full screen and has no sidebar.");
    await page.addInitScript(() => localStorage.setItem("fs-rail", "collapsed"));
    await page.goto(shot.path);
    await page.locator("aside[data-collapsed=true]").waitFor({ state: "visible" });
    await appReady(page, shot.path);
    await compare(page, `${shot.name}-collapsed-desktop.png`, shot.path, "desktop", { fullPage: true });
  });
}

for (const shot of tabShots) {
  test(shot.name, async ({ page }, info) => {
    const viewport = info.project.name;
    await page.addInitScript(() => localStorage.setItem("fs-rail", "expanded"));
    await page.goto(shot.path);
    await appReady(page, shot.path);
    await compare(page, `${shot.name}-${viewport}.png`, shot.path, viewport, { fullPage: true });
  });
}

test("app brochures drawer", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "The drawer is the mobile sidebar.");
  await page.addInitScript(() => localStorage.removeItem("fs-rail"));
  await page.goto("/app/brochures");
  await appReady(page, "/app/brochures");
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("dialog", { name: "App navigation" }).waitFor({ state: "visible" });
  await settle(page);
  await compare(page, "app-brochures-drawer-mobile.png", "/app/brochures", "mobile");
});

const intakeShots = [
  { path: "/new", name: "new-start", ready: "What should we build?" },
  { path: "/app/new", name: "app-new", ready: "What should we build?" },
  { path: "/new?state=failed", name: "new-start-failed", ready: "We couldn’t import that link." },
  { path: "/new/local/details", name: "new-details", ready: "Details & Photos" },
  { path: "/new/local/style", name: "new-style", ready: "Format & Style" },
] as const;

for (const shot of intakeShots) {
  test(shot.name, async ({ page }, info) => {
    const viewport = info.project.name;
    await page.goto(shot.path);
    await expect(page.getByRole("heading", { name: shot.ready })).toBeVisible();
    await settle(page);
    await compare(page, `${shot.name}-${viewport}.png`, shot.path, viewport, { fullPage: true });
  });
}

test("editor text toolbar", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "The format bar shot is the desktop editor.");
  await page.goto("/app/brochures/local/edit");
  await appReady(page, "/app/brochures/local/edit");
  await waitForStream(page);
  await page.locator("#pg").getByRole("heading", { name: "The water is on the balcony." }).click();
  await expect(page.getByRole("toolbar", { name: "Text format" })).toBeVisible();
  await settle(page);
  await compare(page, "app-editor-text-toolbar.png", "/app/brochures/local/edit", "desktop");
});

test("editor photo popover", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "The photo popover shot is the desktop editor.");
  await page.goto("/app/brochures/local/edit");
  await appReady(page, "/app/brochures/local/edit");
  await waitForStream(page);
  await page.locator("#pg").getByLabel(/Photo: Lake Park Harbor Marina/).click();
  await expect(page.getByRole("tab", { name: "Photos" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("button", { name: "Use Primary bath" })).toBeVisible();
  await settle(page);
  await compare(page, "app-editor-photo-popover.png", "/app/brochures/local/edit", "desktop");
});

test("editor layout popover", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "The layout popover shot is the desktop editor.");
  await page.goto("/app/brochures/local/edit");
  await appReady(page, "/app/brochures/local/edit");
  await waitForStream(page);
  await page.getByRole("button", { name: "Inspector" }).click();
  await page.getByRole("tab", { name: "Style" }).click();
  await expect(page.getByRole("button", { name: "Residence", exact: true })).toBeVisible();
  await settle(page);
  await compare(page, "app-editor-layout-popover.png", "/app/brochures/local/edit", "desktop");
});

const dualThemeShots = [
  ...appShots,
  { path: "/app/new", name: "app-new" },
] as const;

for (const shot of dualThemeShots) {
  for (const theme of ["light", "dark"] as const) {
    test(`${shot.name} ${theme}`, async ({ page }, info) => {
      const viewport = info.project.name;
      await page.addInitScript((value) => {
        localStorage.setItem("fs-theme", value);
        localStorage.setItem("fs-rail", "expanded");
      }, theme);
      await page.goto(shot.path);
      if (shot.path === "/app/new") {
        await expect(page.getByRole("heading", { name: "What should we build?" })).toBeVisible();
        await waitForStream(page);
        await settle(page);
      } else {
        await appReady(page, shot.path);
      }
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await compare(page, `${shot.name}-${theme}-${viewport}.png`, shot.path, viewport, { fullPage: true });
    });
  }
}

test("agents", async ({ page }, info) => {
  await page.goto("/agents", { waitUntil: "networkidle" });
  await settle(page);
  const viewport = info.project.name;
  await compare(page, viewport === "mobile" ? "agents-mobile.png" : "agents-desktop.png", "/agents", viewport, {
    fullPage: true,
  });
});
