import { createServer } from "node:http";
import { createReadStream, existsSync } from "node:fs";
import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";

const root = path.resolve("docs/mockups");
const outDir = path.resolve("e2e/visual/baselines");
const port = 4195;

const types = new Map([
  [".html", "text/html; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".png", "image/png"],
  [".webp", "image/webp"],
  [".svg", "image/svg+xml"],
  [".ttf", "font/ttf"],
  [".json", "application/json"],
]);

const server = createServer((req, res) => {
  const url = new URL(req.url || "/", "http://127.0.0.1");
  const file = path.join(root, decodeURIComponent(url.pathname));
  if (!file.startsWith(root) || !existsSync(file)) {
    res.writeHead(404);
    res.end("missing");
    return;
  }
  res.writeHead(200, { "content-type": types.get(path.extname(file)) || "application/octet-stream" });
  createReadStream(file).pipe(res);
});

await new Promise((resolve) => server.listen(port, "127.0.0.1", resolve));

const screens = (await readdir(path.join(root, "screens"))).filter((name) => name.endsWith(".html")).sort();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });

for (const name of screens) {
  const stem = name.slice(0, -5);
  const dest = path.join(outDir, `${stem}-mobile.png`);
  if (existsSync(dest) && (await stat(dest)).size > 0) {
    console.log("keep", stem);
    continue;
  }
  await page.goto(`http://127.0.0.1:${port}/screens/${name}`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  await page.screenshot({ path: dest, fullPage: true });
  console.log("shot", stem);
}

await browser.close();
server.close();
