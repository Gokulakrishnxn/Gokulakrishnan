import * as THREE from "three";
import type { Station } from "./stations";

// A small voxel world: a floating island in space, my name in ice blocks,
// and a beacon for each thing I've built. Plain three.js, no physics library.

export type PlaygroundInput = { moveX: number; moveZ: number; jump: boolean };

type Options = {
  canvas: HTMLCanvasElement;
  stations: Station[];
  input: PlaygroundInput;
  reducedMotion: boolean;
  lowPower: boolean;
  onNear: (station: Station | null) => void;
  onOpen: (station: Station) => void;
  onCoords?: (x: number, y: number, z: number) => void;
};

export type Playground = {
  start: () => void;
  openNearest: () => void;
  dispose: () => void;
};

/* ---------- noise ---------- */

function hash(x: number, z: number, seed: number) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

function noise(x: number, z: number, seed: number) {
  const xi = Math.floor(x);
  const zi = Math.floor(z);
  const xf = x - xi;
  const zf = z - zi;
  const u = xf * xf * (3 - 2 * xf);
  const v = zf * zf * (3 - 2 * zf);
  const a = hash(xi, zi, seed);
  const b = hash(xi + 1, zi, seed);
  const c = hash(xi, zi + 1, seed);
  const d = hash(xi + 1, zi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x: number, z: number, seed: number) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    sum += amp * noise(x * freq, z * freq, seed + i);
    amp *= 0.5;
    freq *= 2;
  }
  return sum / 0.9375;
}

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- pixel textures ---------- */

function shade(hex: string, f: number) {
  const c = new THREE.Color(hex).convertLinearToSRGB();
  c.r = Math.min(1, c.r * f);
  c.g = Math.min(1, c.g * f);
  c.b = Math.min(1, c.b * f);
  return `rgb(${(c.r * 255) | 0},${(c.g * 255) | 0},${(c.b * 255) | 0})`;
}

function pixelTexture(seed: number, draw: (px: (x: number, y: number, c: string) => void, r: () => number) => void, size = 16) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const r = rng(seed);
  draw((x, y, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }, r);
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestMipmapNearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const fill = (base: string, lo: number, hi: number) => (px: (x: number, y: number, c: string) => void, r: () => number) => {
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) px(x, y, shade(base, lo + r() * (hi - lo)));
};

function makeTextures() {
  const dirt = (px: (x: number, y: number, c: string) => void, r: () => number) => fill("#8a5a36", 0.72, 1.1)(px, r);
  const capped = (cap: string) => (px: (x: number, y: number, c: string) => void, r: () => number) => {
    dirt(px, r);
    for (let x = 0; x < 16; x++) {
      const depth = 3 + Math.floor(r() * 3);
      for (let y = 0; y < depth; y++) px(x, y, shade(cap, 0.82 + r() * 0.3));
    }
  };
  return {
    grassTop: pixelTexture(1, fill("#62b23f", 0.78, 1.12)),
    grassSide: pixelTexture(2, capped("#62b23f")),
    dirt: pixelTexture(3, dirt),
    stone: pixelTexture(4, (px, r) => {
      fill("#8d9298", 0.8, 1.08)(px, r);
      for (let i = 0; i < 14; i++) px((r() * 16) | 0, (r() * 16) | 0, shade("#8d9298", 0.62));
    }),
    snowTop: pixelTexture(5, fill("#f2f6fb", 0.9, 1.04)),
    snowSide: pixelTexture(6, capped("#f2f6fb")),
    path: pixelTexture(7, fill("#b8975f", 0.78, 1.08)),
    sand: pixelTexture(8, fill("#e3d29b", 0.88, 1.06)),
    logSide: pixelTexture(9, (px, r) => {
      for (let x = 0; x < 16; x++) {
        const f = x % 4 === 0 ? 0.7 : 0.9 + r() * 0.15;
        for (let y = 0; y < 16; y++) px(x, y, shade("#6e4b2c", f + r() * 0.08));
      }
    }),
    logTop: pixelTexture(10, (px, r) => {
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 16; x++) {
          const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
          const c = d > 6.5 ? "#6e4b2c" : Math.floor(d) % 2 ? "#a7834f" : "#bf9a62";
          px(x, y, shade(c, 0.92 + r() * 0.12));
        }
    }),
    leaves: pixelTexture(11, (px, r) => {
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 16; x++) {
          const v = r();
          px(x, y, shade(v < 0.2 ? "#2b6a28" : v > 0.9 ? "#5fb34f" : "#3d8b37", 0.88 + r() * 0.2));
        }
    }),
    ice: pixelTexture(12, (px, r) => {
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 16; x++) {
          const edge = x === 0 || y === 0 || x === 15 || y === 15;
          const streak = (x + y) % 7 === 0 && r() > 0.35;
          px(x, y, edge ? shade("#d6efff", 0.95) : streak ? "#eef9ff" : shade("#8cc8f2", 0.9 + r() * 0.14));
        }
    }),
    quartz: pixelTexture(13, (px, r) => {
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 16; x++) {
          const edge = x === 0 || y === 0 || x === 15 || y === 15;
          px(x, y, shade("#ece8e1", edge ? 0.86 : 0.96 + r() * 0.05));
        }
    }),
    concrete: pixelTexture(14, fill("#ffffff", 0.86, 1)),
    water: pixelTexture(15, (px, r) => {
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 16; x++) px(x, y, shade((x + y * 3) % 9 === 0 ? "#7fb2ee" : "#3d7fd9", 0.9 + r() * 0.12));
    }),
  };
}

/* ---------- my name, in a 5x7 block font ---------- */

const FONT: Record<string, string[]> = {
  G: [".###.", "#...#", "#....", "#.###", "#...#", "#...#", ".###."],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  I: ["###", ".#.", ".#.", ".#.", ".#.", ".#.", "###"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  N: ["#...#", "##..#", "##..#", "#.#.#", "#..##", "#..##", "#...#"],
};

const NAME = "GOKULAKRISHNAN";

/* ---------- world ---------- */

type Block =
  | "grass" | "dirt" | "stone" | "snow" | "path" | "sand"
  | "log" | "leaves" | "ice" | "quartz" | "concrete";

type Column = { top: number; bottom: number; surface: Block };

const PLAZA = { x: 0, z: 10, r: 17 };
const POND = { x: 31, z: 22, r: 4.5 };
const STRIP = { x0: -45, x1: 45, z0: -22, z1: -13 };
const LETTER_Z = -19;
const SPAWN = new THREE.Vector3(0.5, 4, 10.5);

function buildWorld(stations: Station[]) {
  const columns = new Map<string, Column>();
  const voxels = new Map<string, { type: Block; color?: string }>();
  const key = (x: number, z: number) => `${x},${z}`;
  const vkey = (x: number, y: number, z: number) => `${x},${y},${z}`;

  const bumps = [
    { x: -48, z: 6, r: 13, h: 10 },
    { x: 48, z: -10, r: 12, h: 9 },
    { x: 40, z: 26, r: 7, h: 4 },
    { x: -30, z: 30, r: 8, h: 4 },
  ];

  for (let x = -66; x <= 66; x++) {
    for (let z = -46; z <= 46; z++) {
      const inStrip = x >= STRIP.x0 - 2 && x <= STRIP.x1 + 2 && z >= STRIP.z0 - 2 && z <= STRIP.z1 + 2;
      const nx = x / 62;
      const nz = z / 40;
      const edge = Math.hypot(nx, nz) + (fbm(x * 0.08, z * 0.08, 7) - 0.5) * 0.35;
      if (edge > 1 && !inStrip) continue;

      let h = 4 + (fbm(x * 0.05, z * 0.05, 1) - 0.5) * 7;
      for (const b of bumps) {
        const d = Math.hypot(x - b.x, z - b.z) / b.r;
        if (d < 1.6) h += b.h * Math.exp(-d * d * 1.6);
      }
      if (edge > 0.82) h -= (edge - 0.82) * 14;
      h = Math.max(2, Math.round(h));
      let surface: Block = h >= 10 ? "snow" : h >= 8 && hash(x, z, 9) > 0.55 ? "stone" : "grass";

      const dp = Math.hypot(x + 0.5 - PLAZA.x, z + 0.5 - PLAZA.z);
      if (dp < PLAZA.r) {
        h = 4;
        surface = "grass";
        if (Math.abs(dp - 12) < 0.8) surface = "path";
      } else if (dp < PLAZA.r + 5) {
        h = Math.round(4 + (h - 4) * ((dp - PLAZA.r) / 5));
      }

      // a path from the plaza up to the letters
      if (Math.abs(x + 0.5) < 2.2 && z >= STRIP.z1 && z < PLAZA.z - 11) {
        h = 4;
        surface = "path";
      }

      if (inStrip) {
        const core = x >= STRIP.x0 && x <= STRIP.x1 && z >= STRIP.z0 && z <= STRIP.z1;
        h = core ? 5 : Math.max(4, Math.min(h, 5));
        if (core) surface = "quartz";
      }

      const dpond = Math.hypot(x + 0.5 - POND.x, z + 0.5 - POND.z);
      if (dpond < POND.r) {
        h = 2;
        surface = "sand";
      } else if (dpond < POND.r + 2) {
        h = 4;
        surface = "sand";
      }

      const depth = 2 + Math.round(Math.max(0, 1 - edge) * 15 + fbm(x * 0.1, z * 0.1, 3) * 5);
      columns.set(key(x, z), { top: h, bottom: -depth, surface });
    }
  }

  // trees
  const r = rng(42);
  const trees: { x: number; z: number }[] = [];
  for (let i = 0; i < 400 && trees.length < 46; i++) {
    const x = Math.floor(r() * 120 - 60);
    const z = Math.floor(r() * 84 - 42);
    const col = columns.get(key(x, z));
    if (!col || col.surface !== "grass" || col.top < 4 || col.top > 8) continue;
    if (Math.hypot(x - PLAZA.x, z - PLAZA.z) < PLAZA.r + 3) continue;
    if (z > STRIP.z0 - 4 && z < STRIP.z1 + 4 && Math.abs(x) < 50) continue;
    if (Math.hypot(x - POND.x, z - POND.z) < POND.r + 4) continue;
    if (Math.hypot(x / 62, z / 40) > 0.84) continue;
    if (trees.some((t) => Math.hypot(t.x - x, t.z - z) < 5)) continue;
    trees.push({ x, z });
    const height = 4 + Math.floor(r() * 2);
    for (let y = col.top; y < col.top + height; y++) voxels.set(vkey(x, y, z), { type: "log" });
    const top = col.top + height - 1;
    for (let dy = -1; dy <= 2; dy++) {
      const rad = dy <= 0 ? 2 : 1;
      for (let dx = -rad; dx <= rad; dx++)
        for (let dz = -rad; dz <= rad; dz++) {
          if (Math.abs(dx) === rad && Math.abs(dz) === rad && (dy === 2 || r() > 0.5)) continue;
          const k = vkey(x + dx, top + dy, z + dz);
          if (!voxels.has(k)) voxels.set(k, { type: "leaves" });
        }
    }
  }

  // the name, two blocks deep, standing on the quartz strip
  const widths = [...NAME].map((ch) => FONT[ch][0].length);
  const total = widths.reduce((a, b) => a + b, 0) + NAME.length - 1;
  let cx = -Math.floor(total / 2);
  for (const ch of NAME) {
    const rows = FONT[ch];
    rows.forEach((row, ri) => {
      [...row].forEach((cell, ci) => {
        if (cell !== "#") return;
        for (let dz = 0; dz < 2; dz++) voxels.set(vkey(cx + ci, 5 + (6 - ri), LETTER_Z + dz), { type: "ice" });
      });
    });
    cx += rows[0].length + 1;
  }

  // beacon bases around the plaza ring
  const placed = stations.map((station, i) => {
    const a = ((i + 0.5) / stations.length) * Math.PI * 2;
    const x = Math.round(PLAZA.x + Math.sin(a) * 12);
    const z = Math.round(PLAZA.z - Math.cos(a) * 12);
    for (let dx = -1; dx <= 1; dx++)
      for (let dz = -1; dz <= 1; dz++) voxels.set(vkey(x + dx, 4, z + dz), { type: "concrete", color: station.color });
    return { station, x: x + 0.5, z: z + 0.5 };
  });

  // collision heights: the highest solid block in each column
  const tops = new Map<string, number>();
  for (const [k, c] of columns) tops.set(k, c.top);
  for (const [k, v] of voxels) {
    if (v.type === "leaves") continue;
    const [x, y, z] = k.split(",").map(Number);
    const ck = key(x, z);
    tops.set(ck, Math.max(tops.get(ck) ?? -Infinity, y + 1));
  }
  // the lamp column is a pillar you walk around, not into the light beam
  for (const p of placed) tops.set(key(p.x - 0.5, p.z - 0.5), 9);

  const solid = (x: number, y: number, z: number) => {
    if (voxels.has(vkey(x, y, z))) return true;
    const c = columns.get(key(x, z));
    return !!c && y >= c.bottom && y < c.top;
  };

  return { columns, voxels, placed, tops, solid, key };
}

/* ---------- small helpers ---------- */

function labelTexture(lines: { text: string; font: string; color: string }[], width: number, height: number, panel?: string) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  if (panel) {
    ctx.fillStyle = panel;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const step = height / (lines.length + 1);
  lines.forEach((line, i) => {
    ctx.font = line.font;
    ctx.fillStyle = line.color;
    ctx.fillText(line.text, width / 2, step * (i + 1));
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makePlayer() {
  const skin = "#c68e63";
  const hair = "#1d1611";
  const face = pixelTexture(20, (px) => {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) px(x, y, skin);
    for (let x = 0; x < 8; x++) {
      px(x, 0, hair);
      px(x, 1, hair);
    }
    px(0, 2, hair);
    px(7, 2, hair);
    px(1, 4, "#ffffff");
    px(2, 4, "#2a1d14");
    px(5, 4, "#2a1d14");
    px(6, 4, "#ffffff");
    px(3, 6, "#8a5039");
    px(4, 6, "#8a5039");
  }, 8);
  const side = pixelTexture(21, (px) => {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) px(x, y, y < 3 ? hair : skin);
  }, 8);
  const back = pixelTexture(22, (px) => {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) px(x, y, y < 6 ? hair : skin);
  }, 8);
  const top = pixelTexture(23, (px, r) => {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) px(x, y, shade(hair, 0.9 + r() * 0.3));
  }, 8);
  const hoodie = pixelTexture(24, (px, r) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) px(x, y, shade("#24325a", 0.92 + r() * 0.12));
    for (let y = 2; y < 8; y++) {
      px(6, y, "#d7deea");
      px(9, y, "#d7deea");
    }
  });

  const lambert = (opts: THREE.MeshLambertMaterialParameters) => new THREE.MeshLambertMaterial(opts);
  const headMats = [lambert({ map: side }), lambert({ map: side }), lambert({ map: top }), lambert({ color: skin }), lambert({ map: face }), lambert({ map: back })];
  const hoodieMat = lambert({ map: hoodie });
  const sleeve = lambert({ color: "#24325a" });
  const pants = lambert({ color: "#2b2f36" });
  const hand = lambert({ color: skin });

  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.75, 0.28), hoodieMat);
  body.position.y = 1.095;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), headMats);
  head.position.y = 1.72;

  const limb = (w: number, mats: THREE.Material[], x: number, y: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, 0);
    const geo = new THREE.BoxGeometry(w, 0.72, w);
    geo.translate(0, -0.36, 0);
    pivot.add(new THREE.Mesh(geo, mats));
    return pivot;
  };
  const armMats = [sleeve, sleeve, sleeve, hand, sleeve, sleeve];
  const armL = limb(0.22, armMats, -0.36, 1.45);
  const armR = limb(0.22, armMats, 0.36, 1.45);
  const legL = limb(0.24, [pants, pants, pants, pants, pants, pants], -0.125, 0.72);
  const legR = limb(0.24, [pants, pants, pants, pants, pants, pants], 0.125, 0.72);
  group.add(body, head, armL, armR, legL, legR);
  group.traverse((o) => {
    if (o instanceof THREE.Mesh) o.castShadow = true;
  });
  group.scale.setScalar(0.92);

  const tag = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: labelTexture([{ text: "Gokulakrishnan", font: "600 40px ui-monospace, Menlo, monospace", color: "#ffffff" }], 420, 64, "rgba(0,0,0,0.42)"),
      depthWrite: false,
    }),
  );
  tag.scale.set(2.2, 0.34, 1);
  tag.position.y = 2.42;
  group.add(tag);

  return { group, armL, armR, legL, legR, head };
}

/* ---------- engine ---------- */

export function createPlayground(opts: Options): Playground {
  const { canvas, stations, input, reducedMotion, lowPower } = opts;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lowPower, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, lowPower ? 1.5 : 2));
  renderer.shadowMap.enabled = !lowPower;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#070a1a");
  scene.fog = new THREE.Fog("#141a3a", 110, 300);

  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 1200);

  /* sky */
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(600, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        top: { value: new THREE.Color("#04050d") },
        mid: { value: new THREE.Color("#141a3a") },
        low: { value: new THREE.Color("#3a2f63") },
      },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader:
        "uniform vec3 top; uniform vec3 mid; uniform vec3 low; varying vec3 vP; void main(){ float h = vP.y; vec3 c = h > 0.0 ? mix(mid, top, smoothstep(0.0, 0.6, h)) : mix(mid, low, smoothstep(0.0, -0.4, h)); gl_FragColor = vec4(c, 1.0); }",
    }),
  );
  scene.add(sky);

  const starGeo = new THREE.BufferGeometry();
  const starPos: number[] = [];
  const sr = rng(7);
  for (let i = 0; i < 1800; i++) {
    const u = sr() * 2 - 1;
    const t = sr() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    starPos.push(Math.cos(t) * s * 500, u * 500, Math.sin(t) * s * 500);
  }
  starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: "#dfe7ff", size: 1.6, sizeAttenuation: false, fog: false }));
  scene.add(stars);

  const planet = new THREE.Group();
  const planetBall = new THREE.Mesh(new THREE.SphereGeometry(60, 48, 32), new THREE.MeshLambertMaterial({ color: "#e09a6e", fog: false }));
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(78, 120, 96),
    new THREE.MeshBasicMaterial({ color: "#e9c49b", transparent: true, opacity: 0.32, side: THREE.DoubleSide, fog: false }),
  );
  ring.rotation.x = Math.PI / 2.35;
  planet.add(planetBall, ring);
  planet.position.set(-230, 90, -330);
  scene.add(planet);

  /* light */
  scene.add(new THREE.HemisphereLight("#c9dcff", "#3b2d4f", 1.5));
  const sun = new THREE.DirectionalLight("#fff1d9", 2.6);
  sun.position.set(45, 70, 30);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -80, right: 80, top: 60, bottom: -60, near: 1, far: 220 });
  sun.shadow.bias = -0.0006;
  scene.add(sun);

  /* blocks */
  const tex = makeTextures();
  const lam = (t: THREE.Texture, extra: THREE.MeshLambertMaterialParameters = {}) => new THREE.MeshLambertMaterial({ map: t, ...extra });
  const sided = (side: THREE.Texture, top: THREE.Texture, bottom: THREE.Texture) => {
    const s = lam(side);
    return [s, s, lam(top), lam(bottom), s, s];
  };
  const materials: Record<Block, THREE.Material | THREE.Material[]> = {
    grass: sided(tex.grassSide, tex.grassTop, tex.dirt),
    snow: sided(tex.snowSide, tex.snowTop, tex.dirt),
    path: sided(tex.dirt, tex.path, tex.dirt),
    dirt: lam(tex.dirt),
    stone: lam(tex.stone),
    sand: lam(tex.sand),
    log: sided(tex.logSide, tex.logTop, tex.logTop),
    leaves: lam(tex.leaves),
    ice: lam(tex.ice, { emissive: new THREE.Color("#2f6fb0"), emissiveIntensity: 0.45 }),
    quartz: lam(tex.quartz),
    concrete: lam(tex.concrete),
  };

  const world = buildWorld(stations);
  const buckets = new Map<Block, { pos: number[]; color: string[] }>();
  const push = (type: Block, x: number, y: number, z: number, color?: string) => {
    let b = buckets.get(type);
    if (!b) buckets.set(type, (b = { pos: [], color: [] }));
    b.pos.push(x + 0.5, y + 0.5, z + 0.5);
    b.color.push(color ?? "");
  };
  const exposed = (x: number, y: number, z: number) =>
    !world.solid(x + 1, y, z) || !world.solid(x - 1, y, z) || !world.solid(x, y + 1, z) ||
    !world.solid(x, y - 1, z) || !world.solid(x, y, z + 1) || !world.solid(x, y, z - 1);

  for (const [k, col] of world.columns) {
    const [x, z] = k.split(",").map(Number);
    for (let y = col.bottom; y < col.top; y++) {
      if (!exposed(x, y, z)) continue;
      const fromTop = col.top - 1 - y;
      let type: Block;
      if (fromTop === 0) type = col.surface;
      else if (col.surface === "sand" && fromTop < 3) type = "sand";
      else if (col.surface === "quartz" && fromTop < 2) type = "quartz";
      else if (fromTop < 4 && col.surface !== "snow" && col.surface !== "stone") type = "dirt";
      else type = "stone";
      push(type, x, y, z);
    }
  }
  for (const [k, v] of world.voxels) {
    const [x, y, z] = k.split(",").map(Number);
    if (v.type !== "leaves" && !exposed(x, y, z)) continue;
    push(v.type, x, y, z, v.color);
  }

  const box = new THREE.BoxGeometry(1, 1, 1);
  const m4 = new THREE.Matrix4();
  const tint = new THREE.Color();
  const vary = rng(3);
  for (const [type, b] of buckets) {
    const count = b.pos.length / 3;
    const mesh = new THREE.InstancedMesh(box, materials[type], count);
    for (let i = 0; i < count; i++) {
      m4.makeTranslation(b.pos[i * 3], b.pos[i * 3 + 1], b.pos[i * 3 + 2]);
      mesh.setMatrixAt(i, m4);
      if (b.color[i]) tint.set(b.color[i]);
      else tint.setScalar(0.93 + vary() * 0.09);
      mesh.setColorAt(i, tint);
    }
    mesh.castShadow = type !== "ice";
    mesh.receiveShadow = true;
    mesh.computeBoundingSphere();
    scene.add(mesh);
  }

  /* pond */
  const waterCells: [number, number][] = [];
  for (const [k, col] of world.columns) if (col.top === 2) waterCells.push(k.split(",").map(Number) as [number, number]);
  const water = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 1.7, 1),
    new THREE.MeshLambertMaterial({ map: tex.water, transparent: true, opacity: 0.72, depthWrite: false }),
    waterCells.length,
  );
  waterCells.forEach(([x, z], i) => {
    m4.makeTranslation(x + 0.5, 2.85, z + 0.5);
    water.setMatrixAt(i, m4);
  });
  scene.add(water);

  /* clouds */
  const clouds = new THREE.Group();
  const cloudMat = new THREE.MeshLambertMaterial({ color: "#ffffff", transparent: true, opacity: 0.86 });
  const cr = rng(11);
  for (let i = 0; i < 12; i++) {
    const cloud = new THREE.Group();
    const parts = 3 + Math.floor(cr() * 4);
    for (let p = 0; p < parts; p++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(4 + cr() * 6, 1.2, 3 + cr() * 5), cloudMat);
      m.position.set(cr() * 8 - 4, 0, cr() * 6 - 3);
      cloud.add(m);
    }
    cloud.position.set(cr() * 220 - 110, 44 + cr() * 10, cr() * 160 - 80);
    clouds.add(cloud);
  }
  scene.add(clouds);

  /* snow, a nod to the cold */
  const flakes = reducedMotion ? 300 : lowPower ? 600 : 1400;
  const snowGeo = new THREE.BufferGeometry();
  const snowPos = new Float32Array(flakes * 3);
  const snowSpeed = new Float32Array(flakes);
  const fr = rng(5);
  for (let i = 0; i < flakes; i++) {
    snowPos.set([fr() * 150 - 75, fr() * 50, fr() * 100 - 50], i * 3);
    snowSpeed[i] = 1 + fr() * 2;
  }
  snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
  const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: "#ffffff", size: 0.16, transparent: true, opacity: 0.8, depthWrite: false }));
  scene.add(snow);

  /* beacons */
  const beacons = world.placed.map(({ station, x, z }) => {
    const color = new THREE.Color(station.color);
    const lamp = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color }));
    lamp.position.set(x, 5.5, z);
    const gem = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), new THREE.MeshBasicMaterial({ color }));
    gem.position.set(x, 7.4, z);
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 60, 12, 1, true),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    beam.position.set(x, 38.2, z);
    const label = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: labelTexture(
          [
            { text: station.title.toUpperCase(), font: "700 64px ui-monospace, Menlo, monospace", color: "#ffffff" },
            { text: station.note, font: "500 30px ui-sans-serif, system-ui, sans-serif", color: "rgba(255,255,255,0.72)" },
          ],
          640,
          190,
        ),
        depthWrite: false,
      }),
    );
    label.scale.set(3.8, 1.13, 1);
    label.position.set(x, 9.2, z);
    const light = new THREE.PointLight(color, 6, 9, 1.6);
    light.position.set(x, 6.5, z);
    scene.add(lamp, gem, beam, label, light);
    return { station, x, z, gem, beam };
  });

  /* player */
  const player = makePlayer();
  scene.add(player.group);
  const pos = SPAWN.clone();
  const visual = SPAWN.clone();
  let vy = 0;
  let grounded = true;
  let facing = Math.PI;
  let walk = 0;
  player.group.position.copy(pos);
  player.group.rotation.y = facing;

  /* camera rig */
  let yaw = 0;
  let pitch = 0.32;
  let dist = 9;
  let playing = false;
  let tween = 0;
  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3();
  const fromPos = new THREE.Vector3();
  const fromLook = new THREE.Vector3();

  /* input */
  const keys = new Set<string>();
  const onKeyDown = (e: KeyboardEvent) => {
    if (!playing) return;
    if ((e.target as HTMLElement)?.closest?.("input, textarea")) return;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
    keys.add(e.code);
    if (e.code === "KeyE" || e.code === "Enter") openNearest();
  };
  const onKeyUp = (e: KeyboardEvent) => keys.delete(e.code);
  const onBlur = () => keys.clear();

  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  const onPointerDown = (e: PointerEvent) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: PointerEvent) => {
    if (!dragging || !playing) return;
    yaw -= (e.clientX - lastX) * 0.006;
    pitch = Math.min(1.25, Math.max(0.05, pitch + (e.clientY - lastY) * 0.004));
    lastX = e.clientX;
    lastY = e.clientY;
  };
  const onPointerUp = () => {
    dragging = false;
  };
  const onWheel = (e: WheelEvent) => {
    if (!playing) return;
    e.preventDefault();
    dist = Math.min(18, Math.max(4, dist + e.deltaY * 0.01));
  };
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", onBlur);
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerUp);
  canvas.addEventListener("wheel", onWheel, { passive: false });

  /* collision */
  const R = 0.3;
  const topAt = (x: number, z: number) => world.tops.get(world.key(Math.floor(x), Math.floor(z))) ?? -Infinity;
  const footprint = (x: number, z: number, fn: (top: number) => void) => {
    for (const ox of [-R, R]) for (const oz of [-R, R]) fn(topAt(x + ox, z + oz));
  };
  const blocked = (x: number, z: number) => {
    let hit = false;
    const step = grounded ? 1.05 : 0.3;
    footprint(x, z, (t) => {
      if (t > pos.y + step) hit = true;
    });
    return hit;
  };
  const groundAt = (x: number, z: number) => {
    let g = -Infinity;
    footprint(x, z, (t) => {
      if (t <= pos.y + 1.05) g = Math.max(g, t);
    });
    return g;
  };

  let near: Station | null = null;
  function openNearest() {
    if (near) opts.onOpen(near);
  }

  /* resize */
  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < 640 ? 68 : 55;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  /* loop */
  const clock = new THREE.Clock();
  const move = new THREE.Vector3();
  let elapsed = 0;
  let coordsAt = 0;
  let frame = 0;

  const followTarget = (out: THREE.Vector3, look: THREE.Vector3) => {
    look.set(visual.x, visual.y + 1.6, visual.z);
    out.set(
      look.x + Math.sin(yaw) * Math.cos(pitch) * dist,
      look.y + Math.sin(pitch) * dist,
      look.z + Math.cos(yaw) * Math.cos(pitch) * dist,
    );
    const floor = topAt(out.x, out.z) + 0.6;
    if (out.y < floor) out.y = floor;
  };

  const tick = () => {
    frame = requestAnimationFrame(tick);
    const dt = Math.min(clock.getDelta(), 0.05);
    elapsed += dt;

    if (playing) {
      const ix = (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0) - (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0) + input.moveX;
      const iz = (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0) - (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) + input.moveZ;
      move.set(Math.cos(yaw) * ix + Math.sin(yaw) * iz, 0, -Math.sin(yaw) * ix + Math.cos(yaw) * iz);
      const amount = Math.min(1, move.length());
      if (amount > 0.05) move.normalize();
      else move.set(0, 0, 0);
      const speed = keys.has("ShiftLeft") || keys.has("ShiftRight") ? 9.5 : 5.4;

      const nx = pos.x + move.x * speed * amount * dt;
      if (!blocked(nx, pos.z)) pos.x = nx;
      const nz = pos.z + move.z * speed * amount * dt;
      if (!blocked(pos.x, nz)) pos.z = nz;

      if ((keys.has("Space") || input.jump) && grounded) {
        vy = 8.6;
        grounded = false;
      }
      vy -= 26 * dt;
      pos.y += vy * dt;
      const ground = groundAt(pos.x, pos.z);
      if (pos.y <= ground) {
        pos.y = ground;
        vy = 0;
        grounded = true;
      } else grounded = false;

      if (pos.y < -60) {
        pos.copy(SPAWN);
        visual.copy(SPAWN);
        vy = 0;
      }

      if (amount > 0.05) {
        const target = Math.atan2(move.x, move.z);
        let diff = target - facing;
        diff = Math.atan2(Math.sin(diff), Math.cos(diff));
        facing += diff * Math.min(1, dt * 12);
      }
      walk += dt * (amount > 0.05 ? speed * 1.7 : 0);
      const swing = amount > 0.05 && grounded ? Math.sin(walk) * 0.75 * amount : 0;
      const ease = Math.min(1, dt * 14);
      player.armL.rotation.x += (swing - player.armL.rotation.x) * ease;
      player.armR.rotation.x += (-swing - player.armR.rotation.x) * ease;
      player.legL.rotation.x += (-swing - player.legL.rotation.x) * ease;
      player.legR.rotation.x += (swing - player.legR.rotation.x) * ease;
      const air = grounded ? 0 : -0.5;
      player.armL.rotation.z += (air * -1 - player.armL.rotation.z) * ease;
      player.armR.rotation.z += (air - player.armR.rotation.z) * ease;

      // nearest beacon
      let best: Station | null = null;
      let bestD = 3.4;
      for (const b of beacons) {
        const d = Math.hypot(b.x - pos.x, b.z - pos.z);
        if (d < bestD) {
          bestD = d;
          best = b.station;
        }
      }
      if (best !== near) {
        near = best;
        opts.onNear(near);
      }

      if (opts.onCoords && elapsed - coordsAt > 0.1) {
        coordsAt = elapsed;
        opts.onCoords(pos.x, pos.y, pos.z);
      }
    }

    visual.x = pos.x;
    visual.z = pos.z;
    visual.y += (pos.y - visual.y) * Math.min(1, dt * (pos.y > visual.y ? 18 : 30));
    player.group.position.copy(visual);
    player.group.rotation.y = facing;
    player.head.position.y = 1.72 + (playing ? 0 : Math.sin(elapsed * 2) * 0.01);

    // camera
    if (!playing) {
      // sway in front of the name so it always reads the right way round
      const a = reducedMotion ? 0.35 : Math.sin(elapsed * 0.08) * 0.55;
      camPos.set(Math.sin(a) * 58, 24, LETTER_Z + Math.cos(a) * 58);
      camLook.set(0, 6, LETTER_Z + 6);
    } else {
      const goalPos = new THREE.Vector3();
      const goalLook = new THREE.Vector3();
      followTarget(goalPos, goalLook);
      if (tween < 1) {
        tween = Math.min(1, tween + dt / (reducedMotion ? 0.01 : 1.6));
        const t = 1 - Math.pow(1 - tween, 4);
        camPos.lerpVectors(fromPos, goalPos, t);
        camLook.lerpVectors(fromLook, goalLook, t);
      } else {
        camPos.lerp(goalPos, Math.min(1, dt * 10));
        camLook.lerp(goalLook, Math.min(1, dt * 14));
      }
    }
    camera.position.copy(camPos);
    camera.lookAt(camLook);

    // ambient motion
    for (const b of beacons) {
      b.gem.rotation.y += dt * 1.2;
      b.gem.rotation.x += dt * 0.6;
      b.gem.position.y = 7.4 + Math.sin(elapsed * 1.6 + b.x) * 0.18;
      (b.beam.material as THREE.MeshBasicMaterial).opacity = (b.station === near ? 0.4 : 0.18) + Math.sin(elapsed * 2 + b.z) * 0.04;
    }
    if (!reducedMotion) {
      clouds.children.forEach((c, i) => {
        c.position.x += dt * (0.6 + (i % 3) * 0.2);
        if (c.position.x > 110) c.position.x = -110;
      });
      for (let i = 0; i < flakes; i++) {
        let y = snowPos[i * 3 + 1] - snowSpeed[i] * dt;
        if (y < -5) y = 50;
        snowPos[i * 3 + 1] = y;
        snowPos[i * 3] += Math.sin(elapsed + i) * dt * 0.2;
      }
      snowGeo.attributes.position.needsUpdate = true;
      planet.rotation.y += dt * 0.01;
    }

    renderer.render(scene, camera);
  };
  tick();

  return {
    start() {
      if (playing) return;
      playing = true;
      tween = 0;
      fromPos.copy(camPos);
      fromLook.copy(camLook);
      canvas.focus();
    },
    openNearest,
    dispose() {
      cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("wheel", onWheel);
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        mesh.geometry?.dispose();
        const mats = mesh.material ? (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) : [];
        for (const m of mats) {
          (m as THREE.MeshBasicMaterial).map?.dispose();
          m.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
