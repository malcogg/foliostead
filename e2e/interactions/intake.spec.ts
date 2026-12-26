import { expect, test } from "@playwright/test";

test("blocked listing hosts never start an import", async ({ page }) => {
  await page.goto("/new");
  await expect(page.getByRole("heading", { name: "What should we build?" })).toBeVisible();
  await page.getByLabel("Address, listing link, or notes").fill("https://www.zillow.com/homedetails/1");
  await page.getByRole("button", { name: "Build my brochure" }).click();
  await expect(page.getByRole("heading", { name: "That host cannot be imported." })).toBeVisible();
  await expect(page.getByText("Upload photos or enter the details instead.")).toBeVisible();
});

test("a prompt with decimals is not treated as a listing link", async ({ page }) => {
  await page.goto("/app/new");
  await expect(page.getByRole("heading", { name: "What should we build?" })).toBeVisible();
  await page.getByLabel("Address, listing link, or notes").fill("3 bed, 3.5 bath, 2,940 sq ft.");
  await page.getByRole("button", { name: "Build my brochure" }).click();
  await expect(page.getByRole("heading", { name: "We couldn’t import that link." })).toHaveCount(0);
});
