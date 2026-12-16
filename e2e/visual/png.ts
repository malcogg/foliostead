import { deflateSync, inflateSync } from "node:zlib";

const SIG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function crc32(data: Buffer) {
  let crc = ~0;
  for (const byte of data) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
  }
  return ~crc >>> 0;
}

function chunk(type: string, data: Buffer) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}

function paeth(left: number, up: number, upLeft: number) {
  const estimate = left + up - upLeft;
  const leftDelta = Math.abs(estimate - left);
  const upDelta = Math.abs(estimate - up);
  const diagonal = Math.abs(estimate - upLeft);
  if (leftDelta <= upDelta && leftDelta <= diagonal) return left;
  if (upDelta <= diagonal) return up;
  return upLeft;
}

export function decodePng(buffer: Buffer) {
  if (!buffer.subarray(0, 8).equals(SIG)) throw new Error("not a png");
  let offset = 8;
  let width = 0;
  let height = 0;
  let color = 0;
  let palette: Buffer | undefined;
  let transparency: Buffer | undefined;
  const idat: Buffer[] = [];
  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString("ascii", offset + 4, offset + 8);
    const data = buffer.subarray(offset + 8, offset + 8 + length);
    offset += 12 + length;
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      if (data[8] !== 8 || data[12] !== 0) throw new Error("unsupported png");
      color = data[9];
    } else if (type === "PLTE") {
      palette = Buffer.from(data);
    } else if (type === "tRNS") {
      transparency = Buffer.from(data);
    } else if (type === "IDAT") {
      idat.push(data);
    } else if (type === "IEND") {
      break;
    }
  }
  const stored = color === 6 ? 4 : color === 2 ? 3 : color === 3 ? 1 : 0;
  if (!stored) throw new Error(`unsupported color type ${color}`);
  const inflated = inflateSync(Buffer.concat(idat));
  const stride = width * stored;
  const pixels = Buffer.alloc(height * stride);
  let source = 0;
  for (let y = 0; y < height; y++) {
    const filter = inflated[source++];
    for (let i = 0; i < stride; i++) {
      const raw = inflated[source++];
      const left = i >= stored ? pixels[y * stride + i - stored] : 0;
      const up = y > 0 ? pixels[(y - 1) * stride + i] : 0;
      const upLeft = y > 0 && i >= stored ? pixels[(y - 1) * stride + i - stored] : 0;
      let value = raw;
      if (filter === 1) value = (raw + left) & 255;
      else if (filter === 2) value = (raw + up) & 255;
      else if (filter === 3) value = (raw + Math.floor((left + up) / 2)) & 255;
      else if (filter === 4) value = (raw + paeth(left, up, upLeft)) & 255;
      else if (filter !== 0) throw new Error(`filter ${filter}`);
      pixels[y * stride + i] = value;
    }
  }
  if (color !== 3) return { width, height, channels: stored, pixels };
  if (!palette) throw new Error("indexed png has no palette");
  const hasAlpha = Boolean(transparency?.length);
  const channels = hasAlpha ? 4 : 3;
  const expanded = Buffer.alloc(width * height * channels);
  for (let i = 0; i < pixels.length; i++) {
    const index = pixels[i] * 3;
    const at = i * channels;
    expanded[at] = palette[index] ?? 0;
    expanded[at + 1] = palette[index + 1] ?? 0;
    expanded[at + 2] = palette[index + 2] ?? 0;
    if (hasAlpha) expanded[at + 3] = transparency?.[pixels[i]] ?? 255;
  }
  return { width, height, channels, pixels: expanded };
}

export function encodePng(image: { width: number; height: number; channels: number; pixels: Buffer }) {
  const { width, height, channels, pixels } = image;
  const stride = width * channels;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[(stride + 1) * y] = 0;
    pixels.copy(raw, (stride + 1) * y + 1, y * stride, (y + 1) * stride);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = channels === 4 ? 6 : 2;
  return Buffer.concat([
    SIG,
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

export function cropPngTop(buffer: Buffer, rows: number) {
  const image = decodePng(buffer);
  if (rows <= 0) return buffer;
  if (rows >= image.height) throw new Error("crop is taller than the image");
  const stride = image.width * image.channels;
  return encodePng({
    width: image.width,
    height: image.height - rows,
    channels: image.channels,
    pixels: image.pixels.subarray(rows * stride),
  });
}
