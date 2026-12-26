import type { Page } from "@playwright/test";

/** Next.js PPR leaves hidden S: copies until the stream swap finishes. */
export async function waitForStream(page: Page) {
  await page.waitForFunction(() =>
    [...document.querySelectorAll("[id^='S:']")].every((node) => !node.hasAttribute("hidden") || node.childElementCount === 0),
  );
}
