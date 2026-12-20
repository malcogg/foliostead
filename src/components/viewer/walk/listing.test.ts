import { describe, expect, it } from "vitest";
import { mergeRoom, type Listing } from "./listing";

const listing = {
  brand: "Foliostead",
  sampleNotice: "AI-generated 3D from listing photos — layout may differ",
  rooms: [
    {
      id: "living",
      label: "Living room",
      scene: { url: "living.spz", fileType: "spz", rotationDeg: [0, 0, 0] },
      walk: { floorY: 0, eyeHeight: 1.28, bounds: { min: [-1, -1], max: [1, 1] } },
      dollhouse: { position: [0, 8, 4], target: [0, 0, 0], cutHeight: 2 },
      start: "window",
      stops: [{ id: "window", label: "Atlantic windows", position: [0, 1.28, 0], target: [0, 1, -3] }],
    },
    {
      id: "kitchen",
      label: "Kitchen",
      scene: { url: "kitchen.spz", fileType: "spz", rotationDeg: [0, 0, 0] },
      walk: { floorY: 0, eyeHeight: 1.39, bounds: { min: [-1, -1], max: [1, 1] } },
      dollhouse: { position: [0, 8, 4], target: [0, 0, 0], cutHeight: 2 },
      start: "galley",
      stops: [{ id: "galley", label: "Kitchen galley", position: [0, 1.39, 0], target: [0, 1, -3] }],
    },
  ],
  details: {
    title: "Jupiter by the Sea",
    address: "1660 S Highway A1A #122, Jupiter, FL",
    description: "Demo",
    chips: [["Price", "$1,435,000"]],
  },
} as Listing;

describe("mergeRoom", () => {
  it("opens the living room when no room is named", () => {
    const merged = mergeRoom(listing);
    expect(merged.roomId).toBe("living");
    expect(merged.scene.url).toBe("living.spz");
    expect(merged.sampleNotice).toBe("AI-generated 3D from listing photos — layout may differ");
  });

  it("opens the named room and falls back when the id is unknown", () => {
    expect(mergeRoom(listing, "kitchen").scene.url).toBe("kitchen.spz");
    expect(mergeRoom(listing, "garage").roomId).toBe("living");
  });
});
