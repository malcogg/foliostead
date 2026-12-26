import { existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { routes } from "./routes";
import exclude from "./route-exclude.json";

type Exclude = { path: string; reason: string };

function pageFiles(dir: string, acc: string[] = []) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) pageFiles(full, acc);
    else if (name === "page.tsx") acc.push(full);
  }
  return acc;
}

function toRoute(file: string) {
  const rel = path.relative(path.join("src", "app"), file).split(path.sep);
  const parts = rel.filter((part) => part !== "page.tsx" && !part.startsWith("("));
  return `/${parts.join("/")}`;
}

test("every page is click-tested and has baselines", () => {
  const skipped = exclude as Exclude[];
  for (const entry of skipped) {
    expect(entry.reason?.trim(), `${entry.path} needs an exclude reason`).toBeTruthy();
  }
  const found = pageFiles("src/app").map(toRoute);
  expect(found.length).toBeGreaterThan(0);
  for (const route of found) {
    const listed = routes.find((item) => item.path === route);
    const excused = skipped.find((item) => item.path === route);
    expect(listed || excused, `${route} is missing from e2e/routes.ts`).toBeTruthy();
    if (!listed) continue;
    for (const viewport of ["desktop", "mobile"]) {
      const file = path.join("e2e", "visual", "baselines", `${listed.name}-${viewport}.png`);
      expect(existsSync(file), `${file} is missing`).toBe(true);
      if (listed.path.startsWith("/app")) {
        for (const theme of ["light", "dark"]) {
          const dual = path.join("e2e", "visual", "baselines", `${listed.name}-${theme}-${viewport}.png`);
          expect(existsSync(dual), `${dual} is missing`).toBe(true);
        }
      }
    }
  }
});
