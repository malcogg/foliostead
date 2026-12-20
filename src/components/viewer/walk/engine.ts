import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  SparkRenderer,
  SplatMesh,
  SplatEdit,
  SplatEditSdf,
  SplatEditSdfType,
  SplatEditRgbaBlendMode,
  SplatFileType,
} from "@sparkjsdev/spark";
import { loadListing, type Listing } from "./listing";
import { Occupancy } from "./occupancy";
import { Walker } from "./walk";
import { attachGyro, requestGyroPermission } from "./gyro";
import { buildUI, showFallback, type UI } from "./ui";

function hasWebGL2(): boolean {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const V = (a: number[]) => new THREE.Vector3(a[0], a[1], a[2]);
const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

function splatFileType(value: Listing["scene"]["fileType"]): SplatFileType | undefined {
  if (value === "ply") return SplatFileType.PLY;
  if (value === "spz") return SplatFileType.SPZ;
  if (value === "splat") return SplatFileType.SPLAT;
  if (value === "ksplat") return SplatFileType.KSPLAT;
  return undefined;
}

export async function startWalk(root: HTMLElement, roomId?: string | null): Promise<() => void> {
  const params = new URLSearchParams(location.search);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches || params.has("reduced");
  const touch = matchMedia("(pointer: coarse)").matches || params.has("touch");
  const mobile = touch || Math.min(screen.width, screen.height) < 600;
  const debug = params.has("debug");
  const fixedDt = Number(params.get("fixeddt") ?? 0);
  let virtualNow = 0;
  const clock = () => (fixedDt ? virtualNow : performance.now());
  const abort = new AbortController();
  const { signal } = abort;
  let disposed = false;
  const life: { stop?: () => void } = {};

  const dispose = () => {
    disposed = true;
    abort.abort();
    life.stop?.();
    root.replaceChildren();
    root.classList.remove("has-rooms", "has-joy", "dollhouse", "sheet-open");
  };

  let listing: Listing;
  let base: string;
  try {
    ({ listing, base } = await loadListing(roomId ?? params.get("room")));
  } catch {
    if (!disposed) showFallback(root, "We couldn’t find that listing. Check the link and try again.");
    return dispose;
  }
  if (disposed) return dispose;
  if (!hasWebGL2()) {
    showFallback(
      root,
      "This 3D walkthrough needs WebGL2, which your browser doesn’t support or has turned off. Try the latest Safari, Chrome or Edge, or open the PDF brochure instead.",
      listing,
    );
    return dispose;
  }

  const ui: UI = buildUI(root, listing, touch);
  if (touch) ui.root.classList.add("has-joy");
  const stops = listing.stops;

  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
  let lowPower =
    params.get("lp") === "1" ||
    (params.get("lp") !== "0" &&
      (localStorage.getItem("fs-lowpower") === "1" || saveData || (mobile && (navigator.hardwareConcurrency ?? 8) <= 4)));
  ui.setLowPower(lowPower);
  const dprOverride = params.get("dpr") ? Number(params.get("dpr")) : 0;
  const dprCap = () => dprOverride || (lowPower ? 1 : mobile ? 1.5 : 2);

  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: debug });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, dprCap()));
  renderer.setSize(innerWidth, innerHeight);
  renderer.setClearColor(0x0b1a26);
  ui.canvasHost.append(renderer.domElement);
  renderer.domElement.tabIndex = 0;
  renderer.domElement.setAttribute("aria-label", "3D walkthrough. Arrow keys or WASD to walk, drag to look.");

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.03, 200);
  const spark = new SparkRenderer({
    renderer,
    maxStdDev: lowPower ? Math.sqrt(5) : Math.sqrt(8),
  });
  scene.add(spark);

  const fitFov = () => {
    const aspect = innerWidth / innerHeight;
    const minH = THREE.MathUtils.degToRad(62);
    const v = 2 * Math.atan(Math.tan(minH / 2) / aspect);
    camera.fov = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(v), 62, 96);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  };
  fitFov();

  const sceneUrl = new URL(listing.scene.url, new URL(base, location.href)).href;
  const fileType = splatFileType(listing.scene.fileType);
  const mesh = new SplatMesh({
    url: sceneUrl,
    ...(fileType ? { fileType } : {}),
    onProgress: (e: ProgressEvent) => {
      const total = e.total || listing.scene.splatCount || 1;
      if (e.total) ui.setProgress(Math.min(0.9, (e.loaded / total) * 0.9), `Downloading scan · ${(e.loaded / 1048576).toFixed(1)} of ${(e.total / 1048576).toFixed(1)} MB`);
    },
  });
  const rotation = listing.scene.rotationDeg.map(THREE.MathUtils.degToRad);
  mesh.rotation.set(rotation[0], rotation[1], rotation[2]);
  if (listing.scene.position) mesh.position.copy(V(listing.scene.position));
  mesh.scale.setScalar(listing.scene.scale ?? 1);
  scene.add(mesh);

  const cut = new SplatEdit({ rgbaBlendMode: SplatEditRgbaBlendMode.MULTIPLY, softEdge: 0.15 });
  const cutPlane = new SplatEditSdf({ type: SplatEditSdfType.PLANE, opacity: 0 });
  cutPlane.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, -1, 0));
  const CUT_OFF = 500;
  cutPlane.position.y = CUT_OFF;
  cut.addSdf(cutPlane);
  const clip = listing.dollhouse.clip ?? {
    min: [listing.walk.bounds.min[0] - 0.6, listing.walk.floorY - 1, listing.walk.bounds.min[1] - 0.6],
    max: [listing.walk.bounds.max[0] + 0.6, listing.walk.floorY + 6, listing.walk.bounds.max[1] + 0.6],
  };
  const clipCenter = V(clip.min).add(V(clip.max)).multiplyScalar(0.5);
  const clipHalf = V(clip.max).sub(V(clip.min)).multiplyScalar(0.5);
  const clipBox = new SplatEditSdf({ type: SplatEditSdfType.BOX, opacity: 0, invert: true });
  clipBox.position.copy(clipCenter);
  const setClip = (k: number) => {
    const big = 400;
    clipBox.scale.set(
      THREE.MathUtils.lerp(big, clipHalf.x, k),
      THREE.MathUtils.lerp(big, clipHalf.y, k),
      THREE.MathUtils.lerp(big, clipHalf.z, k),
    );
  };
  setClip(0);
  cut.addSdf(clipBox);
  scene.add(cut);

  const walker = new Walker(listing);
  const startIdx = Math.max(0, stops.findIndex((s) => s.id === listing.start));
  walker.setFromStop(stops[startIdx].position, stops[startIdx].target);
  let current = startIdx;
  let lastStop = startIdx;
  let textShownAt = clock();
  walker.apply(camera);
  ui.setStop(current, stops[current].label, stops[current].caption ?? "", stops.length, true);

  type Mode = "walk" | "anim" | "dollhouse" | "debug";
  let animWalker = false;
  let mode: Mode = "walk";
  let ready = false;

  let anim: { t0: number; dur: number; step: (k: number) => void; done?: () => void } | null = null;
  const animate = (dur: number, step: (k: number) => void, done?: () => void) => {
    if (dur <= 0) {
      step(1);
      done?.();
      return;
    }
    anim = { t0: clock(), dur, step, done };
  };
  const fadeJump = (fn: () => void) => {
    ui.fade.classList.add("on");
    window.setTimeout(() => {
      fn();
      window.setTimeout(() => ui.fade.classList.remove("on"), 60);
    }, 190);
  };

  const showStopText = (i: number) => {
    ui.setStop(i, stops[i].label, stops[i].caption ?? "", stops.length, true);
    textShownAt = clock();
  };

  const goToStop = (iRaw: number) => {
    const i = THREE.MathUtils.clamp(iRaw, 0, stops.length - 1);
    const s = stops[i];
    ui.openSheet(false);
    if (mode === "dollhouse") {
      leaveDollhouse(() => walker.setFromStop(s.position, s.target), i);
      return;
    }
    if (mode === "anim") return;
    current = lastStop = i;
    ui.setStop(i, s.label, s.caption ?? "", stops.length, false);
    if (walker.gyro) walker.gyroBase = { ...walker.gyro };
    const from = { pos: walker.pos.clone(), yaw: walker.yaw, pitch: walker.pitch };
    const tmp = new Walker(listing);
    tmp.setFromStop(s.position, s.target);
    const to = { pos: tmp.pos.clone(), yaw: tmp.yaw, pitch: tmp.pitch };
    const dYaw = wrapAngle(to.yaw - from.yaw);
    const dist = from.pos.distanceTo(to.pos);
    if (reduced) {
      fadeJump(() => {
        walker.setFromStop(s.position, s.target);
        showStopText(i);
      });
      return;
    }
    mode = "anim";
    animWalker = true;
    walker.vel.set(0, 0);
    walker.push = walker.pushStrafe = 0;
    animate(
      THREE.MathUtils.clamp(900 + dist * 260, 900, 2400),
      (k) => {
        const e = ease(k);
        walker.pos.lerpVectors(from.pos, to.pos, e);
        walker.pos.y += Math.sin(Math.PI * e) * Math.min(0.18, dist * 0.04);
        walker.yaw = from.yaw + dYaw * e;
        walker.pitch = from.pitch + (to.pitch - from.pitch) * e;
      },
      () => {
        mode = "walk";
        showStopText(i);
      },
    );
  };

  const orbit = new OrbitControls(camera, renderer.domElement);
  orbit.enabled = false;
  orbit.enableDamping = true;
  orbit.dampingFactor = 0.08;
  orbit.minDistance = 2;
  orbit.maxDistance = 30;
  orbit.maxPolarAngle = THREE.MathUtils.degToRad(80);
  orbit.target.copy(V(listing.dollhouse.target));
  let lastWalk = { pos: walker.pos.clone(), yaw: walker.yaw, pitch: walker.pitch };
  const cutTop = listing.walk.floorY + 6;

  const lookQuat = (eye: THREE.Vector3, target: THREE.Vector3) =>
    new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(eye, target, new THREE.Vector3(0, 1, 0)));

  const enterDollhouse = () => {
    if (mode !== "walk") return;
    ui.openSheet(false);
    lastWalk = { pos: walker.pos.clone(), ...walker.view() };
    const fromPos = camera.position.clone();
    const fromQ = camera.quaternion.clone();
    const pose = innerHeight > innerWidth * 1.1 && listing.dollhouse.portrait ? listing.dollhouse.portrait : listing.dollhouse;
    const toPos = V(pose.position);
    const tgt = V(pose.target);
    const toQ = lookQuat(toPos, tgt);
    mode = "anim";
    animWalker = false;
    ui.setMode("dollhouse");
    ui.setTextVisible(false);
    const run = (k: number) => {
      const e = ease(k);
      camera.position.lerpVectors(fromPos, toPos, e);
      camera.quaternion.slerpQuaternions(fromQ, toQ, e);
      cutPlane.position.y = THREE.MathUtils.lerp(cutTop, listing.dollhouse.cutHeight, Math.min(1, e * 1.4));
      setClip(Math.pow(Math.min(1, e * 1.25), 0.25));
    };
    const done = () => {
      mode = "dollhouse";
      orbit.target.copy(tgt);
      orbit.enabled = true;
      orbit.update();
      ui.showHint(touch ? "Drag to orbit · pinch to zoom · tap the floor or a pin to step in" : "Drag to orbit · scroll to zoom · click the floor or a pin to step in", 6000);
    };
    if (reduced) fadeJump(() => { run(1); done(); });
    else animate(1600, run, done);
  };

  const leaveDollhouse = (setPose?: () => void, stopIdx = -1) => {
    if (mode !== "dollhouse") return;
    orbit.enabled = false;
    if (setPose) setPose();
    else {
      walker.pos.copy(lastWalk.pos);
      walker.yaw = lastWalk.yaw;
      walker.pitch = lastWalk.pitch;
    }
    if (walker.gyro) walker.gyroBase = { ...walker.gyro };
    const fromPos = camera.position.clone();
    const fromQ = camera.quaternion.clone();
    const toPos = new THREE.Vector3(walker.pos.x, walker.eyeY, walker.pos.z);
    walker.pos.y = walker.eyeY;
    const toQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(walker.pitch, walker.yaw, 0, "YXZ"));
    mode = "anim";
    animWalker = false;
    ui.setMode("walk");
    const startCut = cutPlane.position.y;
    const run = (k: number) => {
      const e = ease(k);
      camera.position.lerpVectors(fromPos, toPos, e);
      camera.quaternion.slerpQuaternions(fromQ, toQ, e);
      const out = Math.max(0, (e - 0.55) / 0.45);
      cutPlane.position.y = THREE.MathUtils.lerp(startCut, cutTop, out);
      setClip(1 - out);
    };
    const done = () => {
      cutPlane.position.y = CUT_OFF;
      setClip(0);
      mode = "walk";
      if (stopIdx >= 0) {
        current = lastStop = stopIdx;
        showStopText(stopIdx);
      } else {
        current = -1;
        ui.setStop(-1, "", "", stops.length, false);
      }
    };
    if (reduced) fadeJump(() => { run(1); done(); });
    else animate(1500, run, done);
  };

  const ray = new THREE.Raycaster();
  const floorPoint = (cx: number, cy: number): THREE.Vector3 | null => {
    const ndc = new THREE.Vector2((cx / innerWidth) * 2 - 1, -(cy / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -listing.walk.floorY);
    const p = new THREE.Vector3();
    if (!ray.ray.intersectPlane(plane, p)) return null;
    const b = listing.walk.bounds;
    if (p.x < b.min[0] || p.x > b.max[0] || p.z < b.min[1] || p.z > b.max[1]) return null;
    return p;
  };
  const nearestFree = (p: THREE.Vector3): THREE.Vector3 | null => {
    const occ = walker.occupancy;
    if (!occ || occ.free(p.x, p.z)) return p;
    for (let rr = 0.1; rr <= 1.2; rr += 0.1)
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) {
        const x = p.x + Math.cos(a) * rr;
        const z = p.z + Math.sin(a) * rr;
        if (occ.free(x, z)) return new THREE.Vector3(x, p.y, z);
      }
    return null;
  };

  const walkTo = (p: THREE.Vector3) => {
    const q = nearestFree(p);
    if (!q || mode !== "walk") return;
    const from = walker.pos.clone();
    const to = new THREE.Vector3(q.x, walker.eyeY, q.z);
    const dist = from.distanceTo(to);
    if (dist < 0.2 || dist > 9) return;
    current = -1;
    ui.setStop(-1, "", "", stops.length, false);
    if (reduced) { fadeJump(() => walker.pos.copy(to)); return; }
    mode = "anim";
    animWalker = true;
    animate(THREE.MathUtils.clamp(dist * 420, 500, 2200), (k) => walker.pos.lerpVectors(from, to, ease(k)), () => (mode = "walk"));
  };

  const keys = new Set<string>();
  const typing = (e: KeyboardEvent) => (e.target as HTMLElement)?.tagName === "INPUT";
  window.addEventListener("keydown", (e) => {
    if (typing(e)) return;
    if (e.key === "Escape") ui.openSheet(false);
    if (mode === "dollhouse" && (e.key === "Enter" || e.key === " ")) { leaveDollhouse(); e.preventDefault(); return; }
    if (e.key === "PageDown" || e.key === "]") ui.on.next?.();
    if (e.key === "PageUp" || e.key === "[") ui.on.prev?.();
    if (/^[1-9]$/.test(e.key) && +e.key <= stops.length) goToStop(+e.key - 1);
    if (e.key.toLowerCase() === "m") ui.on.toggleMode?.();
    keys.add(e.code);
    if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault();
  }, { signal });
  window.addEventListener("keyup", (e) => keys.delete(e.code), { signal });
  window.addEventListener("blur", () => keys.clear(), { signal });
  const readKeys = () => {
    const k = (c: string) => (keys.has(c) ? 1 : 0);
    const fwd = k("KeyW") + k("ArrowUp") - k("KeyS") - k("ArrowDown");
    const str = k("KeyD") - k("KeyA");
    const turn = k("ArrowLeft") + k("KeyQ") - k("ArrowRight") - k("KeyE");
    return { fwd, str, turn, fast: keys.has("ShiftLeft") || keys.has("ShiftRight") };
  };

  const el = renderer.domElement;
  const pointers = new Map<number, { x: number; y: number }>();
  let pinchPrev = 0;
  let centroidPrev = { x: 0, y: 0 };
  let down = { x: 0, y: 0, t: 0, moved: 0 };
  let lastTap = { t: 0, x: 0, y: 0 };
  let gyroAsked = false;
  let lookAccum = 0;
  const radPerPx = () => (THREE.MathUtils.degToRad(camera.fov) / innerHeight) * (touch ? 1.1 : 0.9);

  el.addEventListener("pointerdown", (e) => {
    el.focus({ preventScroll: true });
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { el.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    if (pointers.size === 1) down = { x: e.clientX, y: e.clientY, t: clock(), moved: 0 };
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinchPrev = Math.hypot(a.x - b.x, a.y - b.y);
      centroidPrev = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    }
  }, { signal });
  el.addEventListener("pointermove", (e) => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    down.moved += Math.abs(dx) + Math.abs(dy);
    if (mode !== "walk") return;
    if (pointers.size === 1) {
      const k = radPerPx();
      walker.look(dx * k, dy * k);
      lookAccum += Math.abs(dx) + Math.abs(dy);
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      const c = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      walker.push += (dist - pinchPrev) * 0.012;
      walker.push += -(c.y - centroidPrev.y) * 0.006;
      walker.pushStrafe += -(c.x - centroidPrev.x) * 0.005;
      pinchPrev = dist;
      centroidPrev = c;
    }
  }, { signal });
  const endPointer = (e: PointerEvent) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (pointers.size === 1) {
      const [a] = [...pointers.values()];
      down = { x: a.x, y: a.y, t: clock(), moved: 999 };
    }
    const isTap = down.moved < 10 && clock() - down.t < 350 && pointers.size === 0;
    if (e.pointerType === "touch" && !gyroAsked) {
      gyroAsked = true;
      void enableGyro(true);
    }
    if (!isTap) return;
    if (mode === "dollhouse") {
      const p = floorPoint(e.clientX, e.clientY);
      if (p) {
        const q = nearestFree(p);
        if (q) {
          const dir = new THREE.Vector3();
          camera.getWorldDirection(dir);
          leaveDollhouse(() => {
            walker.pos.set(q.x, walker.eyeY, q.z);
            walker.yaw = Math.atan2(-dir.x, -dir.z);
            walker.pitch = 0;
          });
        }
      }
      return;
    }
    const now = clock();
    if (now - lastTap.t < 320 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30) {
      const p = floorPoint(e.clientX, e.clientY);
      if (p) walkTo(p);
      lastTap.t = 0;
    } else lastTap = { t: now, x: e.clientX, y: e.clientY };
  };
  el.addEventListener("pointerup", endPointer, { signal });
  el.addEventListener("pointercancel", endPointer, { signal });
  el.addEventListener("dblclick", (e) => {
    if (mode !== "walk" || touch) return;
    const p = floorPoint(e.clientX, e.clientY);
    if (p) walkTo(p);
  }, { signal });
  el.addEventListener(
    "wheel",
    (e) => {
      if (mode !== "walk") return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : 1;
      const dy = THREE.MathUtils.clamp(e.deltaY * unit, -120, 120);
      if (e.ctrlKey) walker.push += -dy * 0.02;
      else {
        walker.push += -dy * 0.004;
        walker.pushStrafe += THREE.MathUtils.clamp(e.deltaX * unit, -120, 120) * 0.003;
      }
    },
    { passive: false, signal },
  );

  const joy = ui.joystick;
  let joyId = -1;
  const joyMove = (e: PointerEvent) => {
    const box = joy.base.getBoundingClientRect();
    const radius = box.width / 2;
    let x = (e.clientX - (box.left + radius)) / radius;
    let y = (e.clientY - (box.top + radius)) / radius;
    const m = Math.hypot(x, y);
    if (m > 1) { x /= m; y /= m; }
    joy.knob.style.transform = `translate(${x * radius * 0.62}px, ${y * radius * 0.62}px)`;
    const dead = (v: number) => (Math.abs(v) < 0.12 ? 0 : v);
    walker.move.set(dead(x), -dead(y));
  };
  joy.base.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    joyId = e.pointerId;
    joy.base.setPointerCapture(e.pointerId);
    joyMove(e);
  }, { signal });
  joy.base.addEventListener("pointermove", (e) => { if (e.pointerId === joyId && mode === "walk") joyMove(e); }, { signal });
  const joyEnd = (e: PointerEvent) => {
    if (e.pointerId !== joyId) return;
    joyId = -1;
    joy.knob.style.transform = "";
    walker.move.set(0, 0);
    if (!gyroAsked) { gyroAsked = true; void enableGyro(true); }
  };
  joy.base.addEventListener("pointerup", joyEnd, { signal });
  joy.base.addEventListener("pointercancel", joyEnd, { signal });

  let detachGyro: (() => void) | null = null;
  const hasOrientation = touch && "DeviceOrientationEvent" in window;
  ui.setGyro(hasOrientation ? "off" : "hidden");
  const disableGyro = () => {
    if (walker.gyro) {
      const v = walker.view();
      walker.yaw = v.yaw;
      walker.pitch = v.pitch;
    }
    detachGyro?.();
    detachGyro = null;
    walker.gyro = null;
    ui.setGyro(hasOrientation ? "off" : "hidden");
  };
  async function enableGyro(auto: boolean) {
    if (!hasOrientation || detachGyro) return;
    const ok = await requestGyroPermission();
    if (!ok) { if (!auto) ui.showHint("Motion access was declined. You can still drag to look.", 4000); return; }
    let first = true;
    detachGyro = attachGyro((yaw, pitch) => {
      walker.gyro = { yaw, pitch };
      if (first) { walker.gyroBase = { yaw, pitch }; first = false; ui.setGyro("on"); }
    });
    window.setTimeout(() => { if (!walker.gyro) { detachGyro?.(); detachGyro = null; ui.setGyro("hidden"); } }, 1500);
    if (!auto) ui.showHint("Tilt your phone to look around", 3000);
  }

  ui.on.next = () => goToStop((current >= 0 ? current : lastStop) + 1);
  ui.on.prev = () => goToStop((current >= 0 ? current : lastStop + 1) - 1);
  ui.on.dot = (i) => goToStop(i);
  ui.on.pin = (i) => goToStop(i);
  ui.on.toggleMode = () => (mode === "dollhouse" ? leaveDollhouse() : enterDollhouse());
  ui.on.gyro = () => (detachGyro ? disableGyro() : enableGyro(false));
  ui.on.lowPower = (v) => {
    lowPower = v;
    localStorage.setItem("fs-lowpower", v ? "1" : "0");
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, dprCap()));
    renderer.setSize(innerWidth, innerHeight);
    spark.maxStdDev = v ? Math.sqrt(5) : Math.sqrt(8);
  };
  ui.on.lowPower(lowPower);

  window.addEventListener("resize", () => {
    renderer.setSize(innerWidth, innerHeight);
    fitFov();
  }, { signal });

  mesh.initialized
    .then(() => {
      ui.setProgress(0.95, "Mapping rooms");
      return new Promise((resolve) => window.setTimeout(resolve, 30));
    })
    .then(() => {
      if (disposed) return;
      if (listing.walk.collision?.enabled) {
        try {
          walker.occupancy = new Occupancy(mesh, listing);
        } catch (error) {
          console.warn("collision map failed", error);
        }
      }
      ui.setProgress(1, "Ready");
      ready = true;
      ui.hideLoader();
      ui.showHint(
        touch
          ? "Drag to look · joystick to walk · pinch to step · double-tap the floor to go there"
          : "Drag to look · WASD or arrow keys to walk · scroll to step · double-click the floor to go there",
        6500,
      );
    })
    .catch((error) => {
      console.error(error);
      if (!disposed) showFallback(root, "The 3D scan didn’t load. Check your connection and refresh.", listing);
    });

  let last = clock();
  const tmpV = new THREE.Vector3();
  const fps = { frames: 0, t0: performance.now(), value: 0, total: 0 };
  renderer.setAnimationLoop(() => {
    if (fixedDt) virtualNow += fixedDt;
    const now = clock();
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    fps.frames++;
    fps.total++;
    const rnow = performance.now();
    if (rnow - fps.t0 > 1000) { fps.value = (fps.frames * 1000) / (rnow - fps.t0); fps.frames = 0; fps.t0 = rnow; }

    if (anim) {
      const k = Math.min(1, (now - anim.t0) / anim.dur);
      anim.step(k);
      if (k >= 1) { const done = anim.done; anim = null; done?.(); }
    }
    if (mode === "walk") {
      const kb = readKeys();
      if (joyId < 0) walker.move.set(kb.str, kb.fwd);
      walker.turn = kb.turn;
      walker.fast = kb.fast;
      walker.update(dt);
      walker.apply(camera);
      if (current >= 0) {
        const s = stops[current];
        const away = Math.hypot(walker.pos.x - s.position[0], walker.pos.z - s.position[2]);
        if (away > 1.2) { current = -1; ui.setStop(-1, "", "", stops.length, false); }
        else if ((walker.isMoving() || lookAccum > 160) && now - textShownAt > 900) ui.setTextVisible(false);
        else if (now - textShownAt > 9000) ui.setTextVisible(false);
      }
      lookAccum *= 0.96;
    } else if (mode === "anim") {
      if (animWalker) walker.apply(camera);
    } else if (mode === "dollhouse") {
      orbit.update();
    }

    if (mode !== "walk") {
      stops.forEach((s, i) => {
        tmpV.set(s.position[0], listing.walk.floorY + 0.15, s.position[2]).project(camera);
        const pin = ui.pins[i];
        const vis = tmpV.z < 1 && Math.abs(tmpV.x) < 1.1 && Math.abs(tmpV.y) < 1.1;
        pin.style.visibility = vis ? "visible" : "hidden";
        pin.style.transform = `translate(${((tmpV.x + 1) / 2) * innerWidth - 9}px, ${((1 - tmpV.y) / 2) * innerHeight - 9}px)`;
      });
      tmpV.set(walker.pos.x, listing.walk.floorY + 0.15, walker.pos.z).project(camera);
      ui.you.style.transform = `translate(${((tmpV.x + 1) / 2) * innerWidth}px, ${((1 - tmpV.y) / 2) * innerHeight}px)`;
    }
    renderer.render(scene, camera);
  });

  if (debug || params.has("hooks")) {
    (window as Window & { __fs?: unknown }).__fs = {
      THREE, walker, camera, mesh, cutPlane, listing, ui, orbit, fps,
      get ready() { return ready; },
      get mode() { return mode; },
      goToStop, enterDollhouse, leaveDollhouse, walkTo,
      occupancy: () => walker.occupancy?.toDataURL(),
      freeCam(p: number[], t: number[]) { mode = "debug"; orbit.enabled = false; camera.position.copy(V(p)); camera.quaternion.copy(lookQuat(V(p), V(t))); },
      walkMode() { mode = "walk"; },
      setCut(y: number) { cutPlane.position.y = y; setClip(y < 100 ? 1 : 0); },
      key(code: string, ms: number) { keys.add(code); return new Promise((resolve) => window.setTimeout(() => { keys.delete(code); resolve(true); }, ms)); },
    };
  }

  life.stop = () => {
    renderer.setAnimationLoop(null);
    orbit.dispose();
    disableGyro();
    mesh.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };

  return dispose;
}
