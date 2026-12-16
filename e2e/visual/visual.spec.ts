import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, test, type Locator, type Page } from "@playwright/test";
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

test("kit", async ({ page }, info) => {
  await page.goto("/kit");
  await page.evaluate(() => localStorage.removeItem("fs-side"));
  await page.reload();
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

test("agents", async ({ page }, info) => {
  await page.goto("/agents", { waitUntil: "networkidle" });
  await settle(page);
  const viewport = info.project.name;
  await compare(page, viewport === "mobile" ? "agents-any-mobile.png" : "agents-any-desktop.png", "/agents", viewport, {
    fullPage: true,
  });
});
