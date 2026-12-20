import * as THREE from "three";
import type { Listing } from "./listing";
import type { Occupancy } from "./occupancy";

const PITCH_LIMIT = THREE.MathUtils.degToRad(70);

/** First-person walker: eye-height camera, yaw/pitch look, bounded + collision-checked movement. */
export class Walker {
  pos = new THREE.Vector3();
  yaw = 0;
  pitch = 0;
  /** Smoothed velocity on the floor plane (m/s). */
  vel = new THREE.Vector2();
  /** Input intent, -1..1. x = strafe right, y = forward. */
  move = new THREE.Vector2();
  turn = 0;
  /** One-off forward/back impulses (metres) from wheel / pinch. */
  push = 0;
  pushStrafe = 0;
  occupancy: Occupancy | null = null;
  gyro: { yaw: number; pitch: number } | null = null;
  gyroBase = { yaw: 0, pitch: 0 };
  speed: number;
  fast = false;

  constructor(private listing: Listing) {
    this.speed = listing.walk.speed ?? 1.6;
  }

  get eyeY() {
    return this.listing.walk.floorY + this.listing.walk.eyeHeight;
  }

  setFromStop(position: number[], target: number[]) {
    this.pos.set(position[0], this.eyeY, position[2]);
    const d = new THREE.Vector3(target[0] - position[0], target[1] - position[1], target[2] - position[2]);
    this.yaw = Math.atan2(-d.x, -d.z);
    this.pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
    this.vel.set(0, 0);
  }

  look(dYaw: number, dPitch: number) {
    this.yaw += dYaw;
    this.pitch = THREE.MathUtils.clamp(this.pitch + dPitch, -PITCH_LIMIT, PITCH_LIMIT);
  }

  /** Effective view angles (gyro adds on top of drag-look). */
  view(): { yaw: number; pitch: number } {
    if (!this.gyro) return { yaw: this.yaw, pitch: this.pitch };
    return {
      yaw: this.yaw + (this.gyro.yaw - this.gyroBase.yaw),
      pitch: THREE.MathUtils.clamp(this.pitch + (this.gyro.pitch - this.gyroBase.pitch), -PITCH_LIMIT, PITCH_LIMIT),
    };
  }

  /** Try to move by (dx,dz); slides along walls; never leaves bounds. */
  tryMove(dx: number, dz: number): boolean {
    const b = this.listing.walk.bounds;
    const clampX = (x: number) => THREE.MathUtils.clamp(x, b.min[0], b.max[0]);
    const clampZ = (z: number) => THREE.MathUtils.clamp(z, b.min[1], b.max[1]);
    const nx = clampX(this.pos.x + dx);
    const nz = clampZ(this.pos.z + dz);
    const occ = this.occupancy;
    if (!occ) { this.pos.x = nx; this.pos.z = nz; return true; }
    // If we're currently inside an obstacle (e.g. spawned there), let us walk out.
    const stuck = !occ.free(this.pos.x, this.pos.z);
    if (stuck || occ.free(nx, nz)) { this.pos.x = nx; this.pos.z = nz; return true; }
    if (occ.free(nx, this.pos.z)) { this.pos.x = nx; return true; }
    if (occ.free(this.pos.x, nz)) { this.pos.z = nz; return true; }
    return false;
  }

  update(dt: number) {
    const yaw = this.view().yaw;
    this.yaw += this.turn * dt * 1.8;
    const fwd = new THREE.Vector2(-Math.sin(yaw), -Math.cos(yaw));
    const right = new THREE.Vector2(Math.cos(yaw), -Math.sin(yaw));
    const sp = this.speed * (this.fast ? 2 : 1);
    const target = new THREE.Vector2()
      .addScaledVector(fwd, this.move.y * sp)
      .addScaledVector(right, this.move.x * sp);
    const k = 1 - Math.exp(-dt * 10);
    this.vel.lerp(target, k);
    let dx = this.vel.x * dt, dz = this.vel.y * dt;
    // Impulses glide out smoothly.
    const pk = 1 - Math.exp(-dt * 8);
    const p = this.push * pk, ps = this.pushStrafe * pk;
    this.push -= p; this.pushStrafe -= ps;
    dx += fwd.x * p + right.x * ps;
    dz += fwd.y * p + right.y * ps;
    if (dx * dx + dz * dz > 1e-10) this.tryMove(dx, dz);
    this.pos.y += (this.eyeY - this.pos.y) * k;
  }

  isMoving() {
    return this.vel.lengthSq() > 0.01 || Math.abs(this.push) > 0.01;
  }

  apply(camera: THREE.PerspectiveCamera) {
    const v = this.view();
    camera.position.copy(this.pos);
    camera.rotation.set(v.pitch, v.yaw, 0, "YXZ");
  }
}
