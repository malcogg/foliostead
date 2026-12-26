import { expect, test } from "@playwright/test";

test("mobile brochure viewer uses a 44px glass pill and tools sheets", async ({ page, request }, info) => {
  test.skip(info.project.name !== "mobile", "Mobile viewer chrome is checked at 390×844.");
  await page.setViewportSize({ width: 390, height: 844 });

  const minted = await request.post("/api/flipbook", { data: { kind: "a1a3d" } });
  expect(minted.ok(), await minted.text()).toBeTruthy();
  const body = (await minted.json()) as { path: string };
  await page.goto(body.path);

  const pill = page.locator(".ctrl.mob.vm-pill");
  await expect(pill).toBeVisible();
  const box = await pill.boundingBox();
  expect(box?.height ?? 0).toBeGreaterThanOrEqual(43);
  expect(box?.height ?? 0).toBeLessThanOrEqual(46);

  await expect(page.getByRole("link", { name: /Download PDF/i })).toBeHidden();
  const fab = page.locator("#leadFab");
  if (await fab.count()) await expect(fab).toBeHidden();

  await page.getByRole("button", { name: "Chapters" }).click();
  const chapters = page.getByRole("dialog", { name: "Chapters and pages" });
  await expect(chapters).toBeVisible();
  await expect(chapters.getByRole("button").first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(chapters).toBeHidden();

  await page.getByRole("button", { name: "Brochure tools" }).click();
  const tools = page.getByRole("dialog", { name: "Brochure tools" });
  await expect(tools).toBeVisible();
  const pdf = tools.getByRole("link", { name: /Download PDF/i });
  await expect(pdf).toBeVisible();
  await expect(tools.getByRole("button", { name: "Share link" })).toBeVisible();
  await expect(tools.getByRole("button", { name: /theater/i })).toBeVisible();
  await expect(tools.getByRole("button", { name: "Contact / Request info" })).toBeVisible();

  const pdfBox = await pdf.boundingBox();
  const pillBox = await pill.boundingBox();
  expect(pdfBox && pillBox).toBeTruthy();
  if (pdfBox && pillBox) {
    const overlap = !(
      pdfBox.y + pdfBox.height <= pillBox.y ||
      pillBox.y + pillBox.height <= pdfBox.y ||
      pdfBox.x + pdfBox.width <= pillBox.x ||
      pillBox.x + pillBox.width <= pdfBox.x
    );
    expect(overlap).toBe(false);
  }
});
