import { expect, test } from "@playwright/test";
import { masksFor } from "./masks";

// Phase 0 compares /kit only. Baselines for screens that are not built yet
// stay in e2e/visual/baselines until their phase. They are not masked or skipped.
test("kit", async ({ page }, info) => {
  await page.goto("/kit");
  await page.evaluate(() => localStorage.removeItem("fs-side"));
  await page.reload();
  await page.locator("aside[data-ready=true]").waitFor({ state: "attached" });
  await page.evaluate(() => document.fonts.ready);
  const name = info.project.name === "mobile" ? "kit-mobile.png" : "kit-desktop.png";
  await expect(page).toHaveScreenshot(name, {
    fullPage: true,
    mask: masksFor("/kit").map((mask) => page.locator(mask.selector)),
  });
});
