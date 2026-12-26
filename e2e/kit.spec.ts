import { expect, test } from "@playwright/test";
import { waitForStream } from "./stream";

test.beforeEach(async ({ page }) => {
  await page.goto("/kit");
  await page.evaluate(() => localStorage.removeItem("fs-side"));
  await page.reload();
  await waitForStream(page);
  await page.locator("aside[data-ready=true]").waitFor({ state: "attached" });
});

test("tab reaches every visible icon button and shows its tooltip", async ({ page }) => {
  const buttons = page.locator("[data-slot=icon-button]");
  const count = await buttons.count();
  let seen = 0;
  for (let i = 0; i < count; i += 1) {
    const button = buttons.nth(i);
    if (!(await button.isVisible())) continue;
    await button.focus();
    const label = await button.getAttribute("aria-label");
    await expect(page.getByRole("tooltip")).toContainText(label ?? "");
    seen += 1;
  }
  expect(seen).toBeGreaterThan(0);
});

test("escape closes the info popover", async ({ page }) => {
  await page.getByRole("button", { name: "About the kit" }).click();
  await expect(page.getByTestId("info-popover")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("info-popover")).toBeHidden();
});

test("reduced motion removes the sidebar transition", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await waitForStream(page);
  await page.locator("aside[data-ready=true]").waitFor({ state: "attached" });
  const duration = await page.locator("aside").evaluate((el) => getComputedStyle(el).transitionDuration);
  expect(duration).toBe("0s");
});

test("sidebar collapse persists", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "the icon rail is the desktop sidebar");
  await page.getByRole("button", { name: "Collapse sidebar" }).click();
  await page.reload();
  await expect(page.locator("aside")).toHaveAttribute("data-collapsed", "true");
});

test("the mobile drawer opens and closes", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "the drawer is the mobile sidebar");
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.locator("aside")).toHaveAttribute("data-open", "true");
  await page.getByRole("button", { name: "Close menu" }).click();
  await expect(page.locator("aside")).toHaveAttribute("data-open", "false");
});
