import * as THREE from "three";
import type { SplatMesh } from "@sparkjsdev/spark";
import type { Listing } from "./listing";

/**
 * A 2D floor-plan occupancy grid built from the scan itself: any cell with enough
 * opaque splats in the body-height band is a wall or furniture. Gives soft collision
 * for any capture without a hand-made collision mesh.
 */
export class Occupancy {
  readonly minX: number;
  readonly minZ: number;
  readonly cell: number;
  readonly w: number;
  readonly h: number;
  readonly blocked: Uint8Array;
  readonly radius: number;

  constructor(mesh: SplatMesh, listing: Listing) {
    const walk = listing.walk;
    const col = walk.collision!;
    this.cell = col.cell;
    this.radius = col.radius;
    this.minX = walk.bounds.min[0];
    this.minZ = walk.bounds.min[1];
    this.w = Math.ceil((walk.bounds.max[0] - this.minX) / this.cell);
    this.h = Math.ceil((walk.bounds.max[1] - this.minZ) / this.cell);
    const counts = new Uint16Array(this.w * this.h);
    const y0 = walk.floorY + col.bandMin;
    const y1 = walk.floorY + col.bandMax;
    mesh.updateMatrixWorld(true);
    const m = mesh.matrixWorld;
    const v = new THREE.Vector3();
    mesh.forEachSplat((_i, c, s, _q, o) => {
      if (o < 0.35) return;
      if (Math.max(s.x, s.y, s.z) > 0.25) return;
      v.copy(c).applyMatrix4(m);
      if (v.y < y0 || v.y > y1) return;
      const gx = Math.floor((v.x - this.minX) / this.cell);
      const gz = Math.floor((v.z - this.minZ) / this.cell);
      if (gx < 0 || gz < 0 || gx >= this.w || gz >= this.h) return;
      const k = gz * this.w + gx;
      if (counts[k] < 65535) counts[k]++;
    });
    this.blocked = new Uint8Array(this.w * this.h);
    for (let i = 0; i < counts.length; i++) this.blocked[i] = counts[i] >= col.threshold ? 1 : 0;
  }

  private at(gx: number, gz: number): boolean {
    if (gx < 0 || gz < 0 || gx >= this.w || gz >= this.h) return true;
    return this.blocked[gz * this.w + gx] === 1;
  }

  /** True when a body of the configured radius fits at (x,z). */
  free(x: number, z: number): boolean {
    const r = this.radius;
    const gx0 = Math.floor((x - r - this.minX) / this.cell);
    const gx1 = Math.floor((x + r - this.minX) / this.cell);
    const gz0 = Math.floor((z - r - this.minZ) / this.cell);
    const gz1 = Math.floor((z + r - this.minZ) / this.cell);
    for (let gz = gz0; gz <= gz1; gz++)
      for (let gx = gx0; gx <= gx1; gx++) {
        const cx = this.minX + (gx + 0.5) * this.cell;
        const cz = this.minZ + (gz + 0.5) * this.cell;
        if ((cx - x) ** 2 + (cz - z) ** 2 <= r * r + this.cell * this.cell * 0.5 && this.at(gx, gz)) return false;
      }
    return true;
  }

  /** Debug: render the grid as a data URL (white = blocked). */
  toDataURL(): string {
    const c = document.createElement("canvas");
    c.width = this.w;
    c.height = this.h;
    const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(this.w, this.h);
    for (let i = 0; i < this.blocked.length; i++) {
      const b = this.blocked[i] ? 255 : 30;
      img.data[i * 4] = b; img.data[i * 4 + 1] = b; img.data[i * 4 + 2] = b; img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return c.toDataURL();
  }
}
