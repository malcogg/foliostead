import { spawn, type ChildProcess } from "node:child_process";
import { mkdirSync } from "node:fs";
import net from "node:net";
import { test } from "@playwright/test";

let mockups: ChildProcess | undefined;

function waitForPort(port: number) {
  return new Promise<void>((resolve, reject) => {
    const start = Date.now();
    const tick = () => {
      const socket = net.connect(port, "127.0.0.1");
      socket.on("connect", () => {
        socket.end();
        resolve();
      });
      socket.on("error", () => {
        socket.destroy();
        if (Date.now() - start > 10_000) reject(new Error(`port ${port} did not open`));
        else setTimeout(tick, 100);
      });
    };
    tick();
  });
}

test.beforeAll(async () => {
  mkdirSync("test-results/capture", { recursive: true });
  mockups = spawn("python3", ["-m", "http.server", "4195", "--bind", "127.0.0.1"], {
    cwd: "docs/mockups",
    stdio: "ignore",
  });
  await waitForPort(4195);
});

test.afterAll(() => {
  mockups?.kill();
});

test("live agents page", async ({ page }, info) => {
  test.setTimeout(60_000);
  await page.goto("/agents.html", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const name = info.project.name === "mobile" ? "agents-mobile.png" : "agents-desktop.png";
  await page.screenshot({ path: `test-results/capture/${name}`, fullPage: true });
});

for (const screen of ["00b-capture-guide", "00c-pricing"]) {
  test(screen, async ({ page }, info) => {
    test.setTimeout(60_000);
    await page.goto(`http://127.0.0.1:4195/screens/${screen}.html`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: `test-results/capture/${screen}-${info.project.name}.png`,
      fullPage: true,
    });
  });
}
