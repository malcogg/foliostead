const HEX = /^#([0-9a-f]{6})$/i;

function channel(value: number) {
  const next = value / 255;
  return next <= 0.03928 ? next / 12.92 : ((next + 0.055) / 1.055) ** 2.4;
}

export function parseHex(value: string): [number, number, number] | null {
  const match = HEX.exec(value.trim());
  if (!match) return null;
  const n = Number.parseInt(match[1]!, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function luminance(rgb: [number, number, number]) {
  return 0.2126 * channel(rgb[0]) + 0.7152 * channel(rgb[1]) + 0.0722 * channel(rgb[2]);
}

export function contrastRatio(foreground: string, background: string) {
  const fg = parseHex(foreground);
  const bg = parseHex(background);
  if (!fg || !bg) return 0;
  const lighter = Math.max(luminance(fg), luminance(bg));
  const darker = Math.min(luminance(fg), luminance(bg));
  return (lighter + 0.05) / (darker + 0.05);
}

function toHex(rgb: [number, number, number]) {
  return `#${rgb.map((part) => part.toString(16).padStart(2, "0")).join("")}`;
}

/** Darken small text toward ink until it meets WCAG 4.5:1 on the page paper. */
export function readableOn(foreground: string, background: string, minimum = 4.5) {
  const start = parseHex(foreground) ?? parseHex("#16191C");
  const paper = parseHex(background) ?? parseHex("#FAF8F3");
  if (!start || !paper) return "#16191C";
  let rgb: [number, number, number] = [...start];
  for (let step = 0; step < 24; step += 1) {
    const hex = toHex(rgb);
    if (contrastRatio(hex, toHex(paper)) >= minimum) return hex;
    rgb = [
      Math.max(0, Math.round(rgb[0] * 0.82)),
      Math.max(0, Math.round(rgb[1] * 0.82)),
      Math.max(0, Math.round(rgb[2] * 0.82)),
    ];
  }
  return "#16191C";
}
