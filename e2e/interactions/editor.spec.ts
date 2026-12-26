import { expect, test } from "@playwright/test";
import { waitForStream } from "../stream";

test("editor interactions", async ({ page }, info) => {
  await page.goto("/app/brochures/local/edit");
  await page.locator("[data-app-ready]").waitFor();
  await waitForStream(page);

  if (info.project.name === "desktop") {
    await expect(page.locator("aside.fs-side")).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Dashboard" })).toBeVisible();
    await expect(page.getByRole("complementary", { name: "Inspector" })).toHaveCount(0);
    await expect(page.getByRole("complementary", { name: "Ask Folio" })).toBeVisible();
    await page.getByRole("button", { name: "Inspector" }).click();
    await expect(page.getByRole("complementary", { name: "Inspector" })).toBeVisible();
    await expect(page.getByText("1,000 credits to publish")).toBeVisible();
    await page.locator("#pg").getByRole("heading", { name: "The water is on the balcony." }).click();
    await expect(page.getByRole("toolbar", { name: "Text format" })).toBeVisible();
    await expect(page.getByRole("toolbar", { name: "Text format" })).toContainText("Heading");
    await page.getByRole("button", { name: "Italic (⌘I)" }).click();
    await page.keyboard.press("Escape");

    await page.getByLabel(/Photo: Lake Park Harbor Marina/).click();
    await expect(page.getByRole("tab", { name: "Photos" })).toHaveAttribute("aria-selected", "true");
    await expect(page.getByText(/Replacing/)).toBeVisible();
    await page.getByRole("button", { name: "Use Primary bath" }).click();
    await expect(page.locator("#pg img").nth(1)).toHaveAttribute("src", /bath\.webp/);
    await expect(page.locator("#pg")).toHaveClass(/w-\[816px\]/);

    await page.getByRole("tab", { name: "Style" }).click();
    await page.getByRole("button", { name: "Residence", exact: true }).click();
    await expect(page.locator("#pg")).toHaveAttribute("data-layout", "residence");

    await page.getByRole("button", { name: "Page grid" }).click();
    await page.getByRole("button", { name: "Page 7" }).click();
    await expect(page.getByText("Pages 6–7 of 15", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Next page" }).click();
    await expect(page.getByText("Pages 8–9 of 15", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Phone view" }).click();
    await expect(page.locator("#pg")).toHaveAttribute("data-phone", "true");
    await expect(page.locator("#pg")).toHaveClass(/w-\[816px\]/);

    await page.getByRole("button", { name: "Publish" }).click();
    await expect(page.getByTestId("toast")).toContainText("Publish is not connected yet.");

    await page.getByRole("button", { name: "Share · link, QR, embed" }).click();
    await expect(page.getByRole("complementary", { name: "Share" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Share" })).toBeVisible();
    await page.getByRole("button", { name: "Publish now" }).click();
    await expect(page.getByTestId("toast")).toContainText("Publish is not connected yet.");
    return;
  }

  await expect(page.locator("[data-format=single][data-device=mobile]")).toBeVisible();
  await expect(page.locator("[data-format=single][data-device=mobile]").getByRole("heading", { name: "The water is on the balcony." })).toBeVisible();
  await expect(page.getByRole("toolbar", { name: "Text format" })).toHaveCount(0);
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByTestId("toast")).toContainText("Publish is not connected yet.");
  await page.getByRole("button", { name: "More" }).first().click();
  await page.getByRole("button", { name: "Share" }).click();
  await expect(page.getByRole("heading", { name: "Share" })).toBeVisible();
});
