import { expect, test } from "@playwright/test";

test("blocked listing hosts never start an import", async ({ page }) => {
  await page.goto("/new");
  await expect(page.getByRole("heading", { name: "Where should we start?" })).toBeVisible();
  await page.getByLabel("Listing page link").fill("https://www.zillow.com/homedetails/1");
  await page.getByRole("button", { name: "Import" }).first().click();
  await expect(page.getByRole("heading", { name: "That host cannot be imported." })).toBeVisible();
  await expect(page.getByText("Upload photos or enter the details instead.")).toBeVisible();
});
