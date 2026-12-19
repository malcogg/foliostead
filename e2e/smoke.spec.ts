import { expect, test } from "@playwright/test";

for (const path of ["/", "/pricing.html", "/dashboard", "/alp"]) {
  test(path + " still answers", async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status() ?? 0).toBeLessThan(400);
  });
}

test("unknown brochure slug is a 404", async ({ page }) => {
  const response = await page.goto("/b/not-a-slug");
  expect(response?.status()).toBe(404);
});

test("homepage Sign in and Start free open the auth pages", async ({ page }, info) => {
  await page.goto("/");
  await expect(page.getByText("Create your account")).toHaveCount(0);
  if (info.project.name === "desktop") {
    await page.locator(".nav-account").getByRole("link", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/sign-in/);
    await page.goto("/");
    await page.locator(".nav-account").getByRole("link", { name: "Start free" }).click();
    await expect(page).toHaveURL(/\/sign-up/);
  } else {
    await page.locator(".nav-end").getByRole("link", { name: "Start free" }).click();
    await expect(page).toHaveURL(/\/sign-up/);
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.locator("#navPanel").getByRole("link", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/sign-in/);
  }
  await page.goto("/");
  await page.getByRole("link", { name: "Start free →" }).click();
  await expect(page).toHaveURL(/\/sign-up/);
});

test("SSO callback routes answer", async ({ page }) => {
  for (const path of ["/sign-in/sso-callback", "/sign-up/sso-callback"]) {
    const response = await page.goto(path);
    expect(response?.status() ?? 0, path).toBeLessThan(400);
  }
});
