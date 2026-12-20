export type V3 = [number, number, number];

export interface Stop {
  id: string;
  label: string;
  caption?: string;
  /** Eye position in world space (metres, y up). */
  position: V3;
  /** Point the camera looks at. */
  target: V3;
}

export interface Credit {
  title: string;
  author: string;
  authorUrl?: string;
  source: string;
  license: string;
  licenseUrl?: string;
  /** AI-generated scene: render the credit as an AI/World Labs Atlas attribution instead of a scan credit. */
  ai?: { provider: string; providerUrl: string; photoCredit: string };
}

export interface Room {
  id: string;
  label: string;
  scene: Listing["scene"];
  walk: Listing["walk"];
  dollhouse: Listing["dollhouse"];
  start?: string;
  stops: Stop[];
}

export interface Listing {
  brand: string;
  /** Multi-room listings: each room is its own splat. Pick one with ?room=<id>. Merged into scene/walk/dollhouse/stops on load. */
  rooms?: Room[];
  roomId?: string;
  /** Small on-screen label, e.g. when the scan is a stand-in. Omit for a real scan. */
  sampleNotice?: string;
  scene: {
    /** .sog / .spz / .ply / .ksplat, relative to listing.json or absolute. */
    url: string;
    fileType?: "ply" | "spz" | "splat" | "ksplat" | "sog";
    /** Euler rotation in degrees applied to the splat (most trainers export y-down: use [180,0,0]). */
    rotationDeg: V3;
    position?: V3;
    scale?: number;
    splatCount?: number;
    credit?: Credit;
  };
  walk: {
    floorY: number;
    eyeHeight: number;
    /** Walkable rectangle on the floor (x,z). The camera can never leave it. */
    bounds: { min: [number, number]; max: [number, number] };
    speed?: number;
    collision?: {
      enabled: boolean;
      /** Height band above the floor that counts as an obstacle (metres). */
      bandMin: number;
      bandMax: number;
      cell: number;
      /** Opaque splats per cell needed to block it. */
      threshold: number;
      /** Body radius (metres). */
      radius: number;
    };
  };
  dollhouse: {
    position: V3;
    target: V3;
    /** Splats above this world y are hidden in the overview so you can see in. */
    cutHeight: number;
    /** Optional box (world space) outside which splats are hidden in the overview. Defaults to walk bounds + 0.6 m. */
    clip?: { min: V3; max: V3 };
    /** Optional overview camera for portrait screens (e.g. looking down the long axis of the home). */
    portrait?: { position: V3; target: V3 };
  };
  start?: string;
  stops: Stop[];
  details: {
    title: string;
    address: string;
    description: string;
    chips: [string, string][];
    footnote?: string;
  };
}

export const WALK_LISTING_BASE = "/walk/a1a-122-ai/";
export const WALK_LISTING_PATH = `${WALK_LISTING_BASE}listing.json`;

export function mergeRoom(listing: Listing, roomId?: string | null): Listing {
  if (!listing.rooms?.length) return listing;
  const room = listing.rooms.find((item) => item.id === roomId) ?? listing.rooms[0];
  return {
    ...listing,
    roomId: room.id,
    scene: room.scene,
    walk: room.walk,
    dollhouse: room.dollhouse,
    stops: room.stops,
    start: room.start,
  };
}

export async function loadListing(roomId?: string | null): Promise<{ listing: Listing; base: string }> {
  const res = await fetch(WALK_LISTING_PATH);
  if (!res.ok) throw new Error(`listing a1a-122-ai not found (${res.status})`);
  const listing = mergeRoom((await res.json()) as Listing, roomId);
  return { listing, base: WALK_LISTING_BASE };
}
