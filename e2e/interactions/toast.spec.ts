import { expect, test } from "@playwright/test";

test("toasts dismiss on click and after the fade timer", async ({ page }) => {
  await page.goto("/new");
  await expect(page.getByRole("heading", { name: "Where should we start?" })).toBeVisible();
  await page.getByRole("tab", { name: "Paste a link" }).click();
  const toast = page.getByTestId("toast");
  await expect(toast).toContainText("You're on this tab");
  await toast.click();
  await expect(toast).toHaveCount(0);

  await page.getByRole("tab", { name: "Paste a link" }).click();
  await expect(page.getByTestId("toast")).toBeVisible();
  await expect(page.getByTestId("toast")).toHaveCount(0, { timeout: 5000 });
});
