import * as THREE from "three";

/** Converts DeviceOrientation events into yaw/pitch (YXZ) for a phone held in portrait or landscape. */
export function attachGyro(onUpdate: (yaw: number, pitch: number) => void): () => void {
  const euler = new THREE.Euler();
  const q = new THREE.Quaternion();
  const q1 = new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5));
  const q0 = new THREE.Quaternion();
  const zee = new THREE.Vector3(0, 0, 1);
  const out = new THREE.Euler();
  const handler = (e: DeviceOrientationEvent) => {
    if (e.alpha == null || e.beta == null || e.gamma == null) return;
    const legacyOrient = (window as Window & { orientation?: number }).orientation;
    const orient = THREE.MathUtils.degToRad(screen.orientation?.angle ?? legacyOrient ?? 0);
    euler.set(THREE.MathUtils.degToRad(e.beta), THREE.MathUtils.degToRad(e.alpha), -THREE.MathUtils.degToRad(e.gamma), "YXZ");
    q.setFromEuler(euler).multiply(q1).multiply(q0.setFromAxisAngle(zee, -orient));
    out.setFromQuaternion(q, "YXZ");
    onUpdate(out.y, out.x);
  };
  window.addEventListener("deviceorientation", handler);
  return () => window.removeEventListener("deviceorientation", handler);
}

export async function requestGyroPermission(): Promise<boolean> {
  const DOE = window.DeviceOrientationEvent as typeof DeviceOrientationEvent & {
    requestPermission?: () => Promise<string>;
  };
  if (!DOE) return false;
  if (typeof DOE.requestPermission === "function") {
    try {
      return (await DOE.requestPermission()) === "granted";
    } catch {
      return false;
    }
  }
  return true;
}
