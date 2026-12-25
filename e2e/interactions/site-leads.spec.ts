import { expect, test } from "@playwright/test";

test("homepage waitlist and demo do not thank on a keyless save", async ({ page }) => {
  await page.goto("/");
  await page.locator("#wlEmail").fill("ada@example.com");
  await page.getByRole("button", { name: "Join the waitlist" }).click();
  await expect(page.locator("#wlErr")).toContainText("Nothing was stored");
  await expect(page.locator("#wlThanks")).toBeHidden();

  await page.getByRole("button", { name: "Book a demo" }).first().click();
  await page.locator("#leadForm input[name=name]").fill("Ada");
  await page.locator("#leadForm input[name=phone]").fill("5615550100");
  await page.locator("#leadForm input[name=email]").fill("ada@example.com");
  await page.locator("#leadForm button[type=submit]").click();
  await expect(page.locator("#leadErr")).toContainText("Nothing was stored");
  await expect(page.locator("#leadThanks")).not.toHaveClass(/on/);
});

test("details shows skipped photos after the import redirect", async ({ page }) => {
  await page.goto("/new/local/details?skipped=2");
  await expect(page.getByRole("heading", { name: "Details & Photos" })).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "2 photos could not be downloaded." })).toBeVisible();
});
