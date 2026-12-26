import { expect, test } from "@playwright/test";

test("toasts dismiss on click and after the fade timer", async ({ page }) => {
  await page.goto("/new");
  await expect(page.getByRole("heading", { name: "What should we build?" })).toBeVisible();
  await page.getByRole("button", { name: "Build my brochure" }).click();
  const toast = page.getByTestId("toast");
  await expect(toast).toContainText("Add an address, a page link, or notes.");
  await toast.click();
  await expect(toast).toHaveCount(0);

  await page.getByRole("button", { name: "Build my brochure" }).click();
  await expect(page.getByTestId("toast")).toBeVisible();
  await expect(page.getByTestId("toast")).toHaveCount(0, { timeout: 5000 });
});
