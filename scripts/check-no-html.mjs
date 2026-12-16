import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const problems = [];

const tracked = execFileSync("git", ["ls-files", "-z", "--", "public"], { encoding: "utf8" })
  .split("\0")
  .filter((file) => file.endsWith(".html"))
  .sort();
const allow = JSON.parse(readFileSync("e2e/legacy-html-allowlist.json", "utf8")).slice().sort();
const missing = tracked.filter((file) => !allow.includes(file));
const extra = allow.filter((file) => !tracked.includes(file));
if (missing.length || extra.length) {
  problems.push(
    `legacy HTML allowlist is out of date\n  missing: ${missing.join(", ") || "none"}\n  extra: ${extra.join(", ") || "none"}`,
  );
}

function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".next") continue;
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

function routeFromPage(file) {
  const rel = path.relative(path.join("src", "app"), file).split(path.sep);
  const parts = rel.filter((part) => part !== "page.tsx" && !part.startsWith("("));
  return `/${parts.join("/")}`;
}

const pages = new Set(walk("src/app").filter((file) => file.endsWith(`${path.sep}page.tsx`)).map(routeFromPage));
const ported = JSON.parse(readFileSync("e2e/ported-routes.json", "utf8"));
for (const entry of ported) {
  if (!entry.route || !entry.legacy) {
    problems.push("ported-routes entry needs route and legacy");
    continue;
  }
  if (pages.has(entry.route) && existsSync(entry.legacy)) {
    problems.push(`${entry.route} has ${entry.legacy} still on disk`);
  }
}

if (ported.length) {
  const config = readFileSync("next.config.ts", "utf8");
  const rewrites = [...config.matchAll(/source:\s*"([^"]+)"\s*,\s*destination:\s*"([^"]+)"/g)];
  for (const entry of ported) {
    for (const match of rewrites) {
      if (match[1] === entry.route && match[2].endsWith(".html")) {
        problems.push(`${entry.route} still rewrites to ${match[2]}`);
      }
    }
  }
}

for (const file of walk("src")) {
  if (!/\.(ts|tsx|js|jsx|css|mjs)$/.test(file)) continue;
  const text = readFileSync(file, "utf8");
  if (text.includes("cdn.tailwindcss.com")) problems.push(`${file} loads the Tailwind CDN`);
  if (text.includes("<iframe")) problems.push(`${file} contains an iframe`);
  if (text.includes("docs/mockups")) problems.push(`${file} imports from docs/mockups`);
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

console.log(`check:html ok (${tracked.length} legacy html files)`);
