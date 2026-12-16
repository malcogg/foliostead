import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { cropPngTop } from "./png";

const cropRows: Record<string, number> = {
  "00b-capture-guide-desktop.png": 36,
  "00b-capture-guide-mobile.png": 72,
  "00c-pricing-desktop.png": 36,
  "00c-pricing-mobile.png": 72,
};

export default function prepareBaselines() {
  const from = path.join("e2e", "visual", "baselines");
  const to = path.join("e2e", "visual", ".cropped");
  mkdirSync(to, { recursive: true });
  for (const name of readdirSync(from)) {
    if (!name.endsWith(".png")) continue;
    const source = path.join(from, name);
    const rows = cropRows[name] ?? 0;
    if (!rows) copyFileSync(source, path.join(to, name));
    else writeFileSync(path.join(to, name), cropPngTop(readFileSync(source), rows));
  }
}
