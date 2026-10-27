import * as THREE from "three";
import type { Station } from "./stations";
import {
  BOULEVARD,
  CAFE,
  CITY,
  COAST_Z,
  CROSS_Z,
  FONT,
  FOUNTAIN,
  MONO,
  MUSIC,
  PIER,
  PLAZA,
  PROMENADE,
  ROAD,
  SIDE_X,
  SPOTS,
  WADE_Z,
  canvasTexture,
  groundAt,
  onPier,
  rng,
  trafficLight,
  type Box,
} from "./layout";
import { buildBeach, buildCafe, buildMusic, buildStreet } from "./props";
import { CAT_COATS, DOG_COATS, animatePet, makeCat, makeDog } from "./animals";

// A small night city. A boulevard of lit posters, one per thing I've built,
// ends at a plaza with my name on an LED wall. Plain three.js, no physics library.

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
  onHealth?: (health: number, hit: boolean) => void;
  onKnockout?: (down: boolean) => void;
  onZone?: (zone: "music" | null) => void;
};

export type Playground = {
  start: () => void;
  setMusic: (playing: boolean) => void;
  openNearest: () => void;
  dispose: () => void;
};

const SPAWN = new THREE.Vector3(0, 0, 84);

/* ---------- canvas textures ---------- */

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

function glowTexture() {
  return canvasTexture(128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.25, "rgba(255,255,255,0.45)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  });
}

// One facade tile covers 16x16 world units: 8x8 windows of 2 units each
function facade(seed: number, base: string, glass: string) {
  const r = rng(seed);
  const lit: boolean[] = [];
  const warm: boolean[] = [];
  for (let i = 0; i < 64; i++) {
    lit.push(r() < 0.32);
    warm.push(r() < 0.7);
  }
  const cell = 32;
  const map = canvasTexture(256, 256, (ctx) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 64; i++) {
      ctx.fillStyle = glass;
      ctx.fillRect((i % 8) * cell + 5, Math.floor(i / 8) * cell + 6, cell - 10, cell - 10);
    }
  });
  const emissive = canvasTexture(256, 256, (ctx) => {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 64; i++) {
      if (!lit[i]) continue;
      ctx.fillStyle = warm[i] ? "#ffcf8a" : "#a9d4ff";
      ctx.globalAlpha = 0.55 + r() * 0.45;
      ctx.fillRect((i % 8) * cell + 5, Math.floor(i / 8) * cell + 6, cell - 10, cell - 10);
    }
  });
  for (const t of [map, emissive]) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return { map, emissive };
}

function posterTexture(station: Station, index: number) {
  const W = 1024;
  const H = 1536;
  return canvasTexture(W, H, (ctx) => {
    const pad = 84;
    ctx.fillStyle = "#0b0d14";
    ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W * 0.8, 0, 0, W * 0.8, 0, H * 0.9);
    g.addColorStop(0, `${station.color}cc`);
    g.addColorStop(0.45, `${station.color}22`);
    g.addColorStop(1, "transparent");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.font = `600 30px ${MONO}`;
    ctx.textBaseline = "top";
    ctx.fillText(station.kind === "project" ? `PROJECT ${String(index + 1).padStart(2, "0")}` : "PAGE", pad, pad);
    ctx.textAlign = "right";
    ctx.fillText(station.meta.toUpperCase(), W - pad, pad);
    ctx.textAlign = "left";

    ctx.fillStyle = "#ffffff";
    ctx.font = `700 ${station.title.length > 6 ? 150 : 190}px ${FONT}`;
    ctx.fillText(station.title, pad - 8, 300);

    ctx.font = `500 50px ${FONT}`;
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    let y = 530;
    for (const line of wrapText(ctx, station.note, W - pad * 2)) {
      ctx.fillText(line, pad, y);
      y += 64;
    }

    y += 60;
    ctx.fillStyle = station.color;
    ctx.fillRect(pad, y, 72, 6);
    y += 40;
    ctx.font = `600 30px ${MONO}`;
    ctx.fillText(station.kind === "project" ? "WHY IT MATTERS" : "WHAT'S INSIDE", pad, y);
    y += 70;

    ctx.fillStyle = "rgba(255,255,255,0.78)";
    ctx.font = `400 42px ${FONT}`;
    for (const line of wrapText(ctx, station.why, W - pad * 2)) {
      ctx.fillText(line, pad, y);
      y += 60;
    }

    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fillRect(pad, H - 190, W - pad * 2, 2);
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.font = `600 30px ${MONO}`;
    ctx.fillText("WALK UP · PRESS E TO OPEN", pad, H - 140);
    ctx.textAlign = "right";
    ctx.fillStyle = station.color;
    ctx.fillText(station.external ? "↗" : "→", W - pad, H - 140);
  });
}

function nameWallTexture() {
  return canvasTexture(2048, 512, (ctx) => {
    ctx.fillStyle = "#06070c";
    ctx.fillRect(0, 0, 2048, 512);
    // LED dot grid
    ctx.fillStyle = "rgba(255,255,255,0.035)";
    for (let y = 0; y < 512; y += 8) for (let x = 0; x < 2048; x += 8) ctx.fillRect(x, y, 3, 3);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(120,170,255,0.9)";
    ctx.shadowBlur = 40;
    ctx.fillStyle = "#ffffff";
    ctx.font = `800 200px ${FONT}`;
    ctx.fillText("GOKULAKRISHNAN", 1024, 230);
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.font = `600 40px ${MONO}`;
    ctx.fillText("AI ENGINEER  ·  BUILDER  ·  WELCOME TO MY CITY", 1024, 400);
  });
}

function nameTag() {
  return canvasTexture(240, 80, (ctx) => {
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.beginPath();
    ctx.roundRect(0, 0, 240, 80, 40);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = `600 40px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Gokul", 120, 42);
  });
}

/* ---------- city plan ---------- */

function planCity() {
  const r = rng(2026);
  const buildings: Box[] = [];
  const xs = [CITY.x0 - 20, ...SIDE_X.flatMap((x) => [x - ROAD, x + ROAD]), -BOULEVARD, BOULEVARD, CITY.x1 + 20].sort((a, b) => a - b);
  const zs = [CITY.z0 - 20, ...CROSS_Z.flatMap((z) => [z - ROAD, z + ROAD]), CITY.z1].sort((a, b) => a - b);

  // blocks sit between pairs of road edges
  const spans = (edges: number[]) => {
    const out: [number, number][] = [];
    for (let i = 0; i < edges.length - 1; i += 2) out.push([edges[i], edges[i + 1]]);
    return out;
  };
  const blocks: Box[] = [];
  for (const [x0, x1] of spans(xs))
    for (const [z0, z1] of spans(zs)) blocks.push({ x0, x1, z0, z1, h: 0 });

  const overlapsPlaza = (b: Box) => b.x1 > PLAZA.x0 - 4 && b.x0 < PLAZA.x1 + 4 && b.z1 > PLAZA.z0 - 4 && b.z0 < PLAZA.z1 + 4;
  const cut = (a0: number, a1: number) => {
    const parts: [number, number][] = [];
    let a = a0;
    while (a1 - a > 10) {
      const size = Math.min(a1 - a, 10 + r() * 12);
      const take = a1 - a - size < 9 ? a1 - a : size;
      parts.push([a, a + take]);
      a += take;
    }
    return parts;
  };

  for (const block of blocks) {
    const inset = 3; // sidewalk
    for (const [x0, x1] of cut(block.x0 + inset, block.x1 - inset))
      for (const [z0, z1] of cut(block.z0 + inset, block.z1 - inset)) {
        const b: Box = { x0: x0 + 0.6, x1: x1 - 0.6, z0: z0 + 0.6, z1: z1 - 0.6, h: 0 };
        if (overlapsPlaza(b)) continue;
        if (b.x1 > CAFE.x0 && b.x0 < CAFE.x1 && b.z1 > CAFE.z0 && b.z0 < CAFE.z1) continue;
        const cx = (b.x0 + b.x1) / 2;
        const cz = (b.z0 + b.z1) / 2;
        const downtown = Math.max(0, 1 - Math.hypot(cx, cz + 70) / 140);
        const nearBoulevard = Math.abs(cx) < 30 ? 0.6 : 1;
        b.h = Math.round((8 + r() * 22 + downtown * downtown * 70 * r()) * nearBoulevard + 6);
        buildings.push(b);
      }
  }
  // a landmark tower behind the name wall, the tallest thing in the skyline
  buildings.push({ x0: -12, x1: 12, z0: -130, z1: -114, h: 96 });
  return { buildings, blocks };
}

/* ---------- people and cars ---------- */

type Look = { skin: string; top: string; pants: string; shoes: string; hair: string };

const ME: Look = { skin: "#c68e63", top: "#24325a", pants: "#262a33", shoes: "#eceef2", hair: "#16110d" };

function makePerson(look: Look, tag?: THREE.Texture) {
  const std = (color: string, roughness = 0.7) => new THREE.MeshStandardMaterial({ color, roughness });
  const skin = std(look.skin, 0.6);
  const hoodie = std(look.top, 0.8);
  const pants = std(look.pants, 0.85);
  const shoes = std(look.shoes, 0.5);
  const hair = std(look.hair, 0.9);

  const group = new THREE.Group();
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.42, 6, 16), hoodie);
  torso.scale.z = 0.72;
  torso.position.y = 1.3;
  const head = new THREE.Group();
  head.position.y = 1.86;
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), skin);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.212, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), hair);
  cap.rotation.x = -0.35;
  cap.position.set(0, 0.03, -0.02);
  head.add(face, cap);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.12, 12), skin);
  neck.position.y = 1.66;

  const limb = (radius: number, length: number, mat: THREE.Material, x: number, y: number, end: THREE.Mesh) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, 0);
    const geo = new THREE.CapsuleGeometry(radius, length, 4, 12);
    geo.translate(0, -length / 2 - radius, 0);
    pivot.add(new THREE.Mesh(geo, mat));
    end.position.y += -length - radius * 2;
    pivot.add(end);
    return pivot;
  };
  const hand = () => new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), skin);
  const shoe = () => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.1, 0.3), shoes);
    m.position.set(0, 0.08, 0.05);
    return m;
  };
  const armL = limb(0.075, 0.48, hoodie, -0.33, 1.55, hand());
  const armR = limb(0.075, 0.48, hoodie, 0.33, 1.55, hand());
  const legL = limb(0.1, 0.62, pants, -0.12, 0.92, shoe());
  const legR = limb(0.1, 0.62, pants, 0.12, 0.92, shoe());
  group.add(torso, neck, head, armL, armR, legL, legR);
  group.traverse((o) => {
    if (o instanceof THREE.Mesh) o.castShadow = true;
  });

  if (tag) {
    const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: tag, depthWrite: false }));
    label.scale.set(0.9, 0.3, 1);
    label.position.y = 2.45;
    group.add(label);
  }
  group.scale.setScalar(0.92);
  return { group, armL, armR, legL, legR };
}

function makeCar(color: string) {
  const car = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.62, 4.2), new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.6 }));
  body.position.y = 0.55;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.55, 2.2), new THREE.MeshStandardMaterial({ color: "#0d1018", roughness: 0.15, metalness: 0.8 }));
  cabin.position.set(0, 1.12, -0.2);
  const head = new THREE.MeshBasicMaterial({ color: "#fff6dc" });
  const tail = new THREE.MeshBasicMaterial({ color: "#ff2d4a" });
  const lamp = (mat: THREE.Material, x: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.06), mat);
    m.position.set(x, 0.62, z);
    return m;
  };
  car.add(body, cabin, lamp(head, -0.6, 2.11), lamp(head, 0.6, 2.11), lamp(tail, -0.6, -2.11), lamp(tail, 0.6, -2.11));
  return car;
}

function splatTexture(seed: number) {
  const r = rng(seed);
  return canvasTexture(128, 128, (ctx) => {
    for (let i = 0; i < 14; i++) {
      const a = r() * Math.PI * 2;
      const d = i === 0 ? 0 : 10 + r() * 42;
      ctx.fillStyle = r() < 0.5 ? "#7a0a10" : "#a3121b";
      ctx.globalAlpha = 0.75 + r() * 0.25;
      ctx.beginPath();
      ctx.arc(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, i === 0 ? 30 : 3 + r() * 10, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

/* ---------- engine ---------- */

export function createPlayground(opts: Options): Playground {
  const { canvas, stations, input, reducedMotion, lowPower } = opts;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lowPower, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, lowPower ? 1.25 : 2));
  renderer.shadowMap.enabled = !lowPower;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.45;

  const scene = new THREE.Scene();
  const horizon = new THREE.Color("#1b1d3a");
  scene.background = horizon;
  scene.fog = new THREE.FogExp2(horizon, 0.0065);
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 1500);

  /* sky */
  scene.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(800, 32, 16),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { top: { value: new THREE.Color("#03040a") }, mid: { value: horizon }, glow: { value: new THREE.Color("#5a3a6e") } },
        vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader:
          "uniform vec3 top; uniform vec3 mid; uniform vec3 glow; varying vec3 vP; void main(){ float h = vP.y; vec3 c = mix(mid, top, smoothstep(0.02, 0.55, h)); c = mix(c, glow, (1.0 - smoothstep(0.0, 0.12, abs(h))) * 0.55); gl_FragColor = vec4(c, 1.0); }",
      }),
    ),
  );
  const starPos: number[] = [];
  const sr = rng(7);
  for (let i = 0; i < 1500; i++) {
    const u = 0.15 + sr() * 0.85;
    const t = sr() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    starPos.push(Math.cos(t) * s * 700, u * 700, Math.sin(t) * s * 700);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: "#dfe7ff", size: 1.5, sizeAttenuation: false, fog: false })));

  const glow = glowTexture();
  const sprite = (color: string, size: number, opacity = 1, fog = true) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, fog }));
    s.scale.setScalar(size);
    return s;
  };
  const moon = new THREE.Mesh(new THREE.SphereGeometry(18, 32, 16), new THREE.MeshBasicMaterial({ color: "#f3efe4", fog: false }));
  moon.position.set(-220, 210, -520);
  const moonGlow = sprite("#9fb8ff", 160, 0.55, false);
  moonGlow.position.copy(moon.position);
  scene.add(moon, moonGlow);

  /* light */
  scene.add(new THREE.HemisphereLight("#8fa3e6", "#2a2236", 2.4));
  const moonLight = new THREE.DirectionalLight("#c4d2ff", 2.2);
  moonLight.castShadow = true;
  moonLight.shadow.mapSize.set(2048, 2048);
  Object.assign(moonLight.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 260 });
  moonLight.shadow.bias = -0.0005;
  scene.add(moonLight, moonLight.target);

  /* ground */
  const plane = (w: number, d: number, mat: THREE.Material, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    m.receiveShadow = true;
    scene.add(m);
    return m;
  };
  plane(1200, 1200, new THREE.MeshStandardMaterial({ color: "#121318", roughness: 0.95 }), 0, 0, 0);

  const tiles = canvasTexture(128, 128, (ctx) => {
    ctx.fillStyle = "#3d414d";
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = "#33363f";
    ctx.fillRect(0, 0, 128, 3);
    ctx.fillRect(0, 0, 3, 128);
    ctx.fillRect(0, 63, 128, 2);
    ctx.fillRect(63, 0, 2, 128);
  });
  tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping;
  const paving = (w: number, d: number) => {
    const t = tiles.clone();
    t.repeat.set(w / 4, d / 4);
    t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 });
  };
  const boulevardLen = CITY.z1 - PLAZA.z1 + 10;
  plane(BOULEVARD * 2, boulevardLen, paving(BOULEVARD * 2, boulevardLen), 0, 0.02, PLAZA.z1 + boulevardLen / 2 - 10);
  plane(PLAZA.x1 - PLAZA.x0, PLAZA.z1 - PLAZA.z0, paving(PLAZA.x1 - PLAZA.x0, PLAZA.z1 - PLAZA.z0), 0, 0.025, (PLAZA.z0 + PLAZA.z1) / 2);

  const city = planCity();
  const sidewalk = new THREE.MeshStandardMaterial({ color: "#363944", roughness: 0.9 });
  for (const b of city.blocks) {
    if (b.x0 >= -BOULEVARD && b.x1 <= BOULEVARD) continue;
    plane(b.x1 - b.x0, b.z1 - b.z0, sidewalk, (b.x0 + b.x1) / 2, 0.03, (b.z0 + b.z1) / 2);
  }

  // lane dashes and crosswalks
  const markings: THREE.Matrix4[] = [];
  const flat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  const mark = (x: number, z: number, w: number, d: number) => {
    markings.push(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.04, z), flat, new THREE.Vector3(w, d, 1)));
  };
  for (const z of CROSS_Z) {
    for (let x = CITY.x0; x < CITY.x1; x += 6) if (Math.abs(x) > BOULEVARD + 2) mark(x, z, 2.6, 0.18);
    for (let x = -BOULEVARD + 1; x < BOULEVARD; x += 1.6) {
      mark(x, z - ROAD + 1.4, 0.8, 2.2);
      mark(x, z + ROAD - 1.4, 0.8, 2.2);
    }
  }
  for (const x of SIDE_X) for (let z = CITY.z0; z < CITY.z1; z += 6) if (!CROSS_Z.some((c) => Math.abs(z - c) < ROAD + 1)) mark(x, z, 0.18, 2.6);
  const markMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: "#c9cbd3", transparent: true, opacity: 0.55 }), markings.length);
  markings.forEach((m, i) => markMesh.setMatrixAt(i, m));
  scene.add(markMesh);

  /* buildings */
  const palettes: [string, string][] = [
    ["#2a2f3d", "#141a28"],
    ["#38343a", "#171b26"],
    ["#1f2a36", "#0f1a28"],
    ["#3a3f4b", "#1a2030"],
    ["#2b2732", "#120f1a"],
  ];
  const roofMat = new THREE.MeshStandardMaterial({ color: "#16181f", roughness: 0.9 });
  const sideMats = palettes.map(([base, glass], i) => {
    const f = facade(100 + i, base, glass);
    return new THREE.MeshStandardMaterial({ map: f.map, emissiveMap: f.emissive, emissive: "#ffffff", emissiveIntensity: 1.1, roughness: 0.55, metalness: 0.25 });
  });
  const br = rng(9);
  const beacons: THREE.Mesh[] = [];
  const beaconMat = new THREE.MeshBasicMaterial({ color: "#ff3b4e" });
  for (const b of city.buildings) {
    const w = b.x1 - b.x0;
    const d = b.z1 - b.z0;
    const geo = new THREE.BoxGeometry(w, b.h, d);
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    // windows keep their size: repeat the facade by each face's real width and height
    const faceSize = [d, d, 0, 0, w, w];
    for (let f = 0; f < 6; f++) {
      if (!faceSize[f]) continue;
      for (let v = 0; v < 4; v++) {
        const i = f * 4 + v;
        uv.setXY(i, uv.getX(i) * (faceSize[f] / 16), uv.getY(i) * (b.h / 16));
      }
    }
    const side = sideMats[Math.floor(br() * sideMats.length)];
    const mesh = new THREE.Mesh(geo, [side, side, roofMat, roofMat, side, side]);
    mesh.position.set((b.x0 + b.x1) / 2, b.h / 2, (b.z0 + b.z1) / 2);
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);

    if (br() < 0.5) {
      const unit = new THREE.Mesh(new THREE.BoxGeometry(w * 0.3, 1.4, d * 0.3), roofMat);
      unit.position.set(mesh.position.x + (br() - 0.5) * w * 0.4, b.h + 0.7, mesh.position.z + (br() - 0.5) * d * 0.4);
      scene.add(unit);
    }
    if (b.h > 45) {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 8, 6), roofMat);
      mast.position.set(mesh.position.x, b.h + 4, mesh.position.z);
      const light = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), beaconMat);
      light.position.set(mesh.position.x, b.h + 8.2, mesh.position.z);
      scene.add(mast, light);
      beacons.push(light);
    }
  }

  /* boulevard: trees and street lights */
  const solids: Box[] = city.buildings.map((b) => ({ ...b }));
  const trunkMat = new THREE.MeshStandardMaterial({ color: "#3a2b22", roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: "#2f6b4f", roughness: 0.8, flatShading: true });
  const leafGeo = new THREE.IcosahedronGeometry(1.8, 1);
  const trunkGeo = new THREE.CylinderGeometry(0.16, 0.22, 3, 8);
  const poleMat = new THREE.MeshStandardMaterial({ color: "#3b3f4a", roughness: 0.5, metalness: 0.6 });
  const bulbMat = new THREE.MeshBasicMaterial({ color: "#ffe2b0" });
  const poolMat = new THREE.MeshBasicMaterial({ map: glow, color: "#ffb866", transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending });
  const onCross = (z: number, pad: number) => CROSS_Z.some((c) => Math.abs(z - c) < ROAD + pad);
  const nearPoster = (x: number, z: number) => SPOTS.some(([px, pz]) => Math.abs(px - x) < 5 && Math.abs(pz - z) < 6);
  for (let z = CITY.z1 - 4; z > PLAZA.z1; z -= 11) {
    for (const side of [-1, 1]) {
      if (onCross(z, 3)) continue;
      const tx = side * 12.5;
      if (!nearPoster(tx, z)) {
        const tree = new THREE.Group();
        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
        trunk.position.y = 1.5;
        const leaves = new THREE.Mesh(leafGeo, leafMat);
        leaves.position.y = 4.2;
        leaves.scale.set(1, 1.15, 1);
        tree.add(trunk, leaves);
        tree.position.set(tx, 0, z);
        tree.rotation.y = z;
        tree.traverse((o) => {
          if (o instanceof THREE.Mesh) o.castShadow = true;
        });
        scene.add(tree);
        solids.push({ x0: tx - 0.4, x1: tx + 0.4, z0: z - 0.4, z1: z + 0.4, h: 6 });
      }
      const lz = z - 5.5;
      if (onCross(lz, 2)) continue;
      const lx = side * 14.6;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 6.5, 8), poleMat);
      pole.position.set(lx, 3.25, lz);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.1, 0.1), poleMat);
      arm.position.set(lx - side * 0.8, 6.45, lz);
      const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 0.3), bulbMat);
      bulb.position.set(lx - side * 1.4, 6.35, lz);
      const halo = sprite("#ffcf8f", 3.2, 0.8);
      halo.position.copy(bulb.position);
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), poolMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(lx - side * 1.4, 0.05, lz);
      scene.add(pole, arm, bulb, halo, pool);
      solids.push({ x0: lx - 0.2, x1: lx + 0.2, z0: lz - 0.2, z1: lz + 0.2, h: 6 });
    }
  }

  /* plaza: my name on an LED wall */
  const wallZ = PLAZA.z0 + 6;
  const wall = new THREE.Group();
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(48, 12), new THREE.MeshBasicMaterial({ map: nameWallTexture(), toneMapped: false }));
  screen.position.y = 10;
  const wallMat = new THREE.MeshStandardMaterial({ color: "#14161c", roughness: 0.4, metalness: 0.7 });
  const panel = new THREE.Mesh(new THREE.BoxGeometry(49.2, 13.2, 0.8), wallMat);
  panel.position.set(0, 10, -0.45);
  for (const x of [-18, 18]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.8, 4, 0.8), wallMat);
    leg.position.set(x, 2, -0.45);
    wall.add(leg);
  }
  const wallGlow = sprite("#6f9bff", 1, 0.28);
  wallGlow.scale.set(80, 30, 1);
  wallGlow.position.set(0, 10, -2);
  wall.add(wallGlow, panel, screen);
  wall.position.set(0, 0, wallZ);
  scene.add(wall);
  solids.push({ x0: -25, x1: 25, z0: wallZ - 1, z1: wallZ + 0.2, h: 16 });

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(9, 9.4, 96),
    new THREE.MeshBasicMaterial({ color: "#8fb3ff", transparent: true, opacity: 0.5, toneMapped: false }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(0, 0.06, -72);
  scene.add(ring);

  /* posters */
  const frameMat = new THREE.MeshStandardMaterial({ color: "#1a1c23", roughness: 0.35, metalness: 0.7 });
  let projectIndex = 0;
  const posters = stations.slice(0, SPOTS.length).map((station, i) => {
    const [x, z, facing] = SPOTS[i];
    const group = new THREE.Group();
    const index = station.kind === "project" ? projectIndex++ : 0;
    const face = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 7.8), new THREE.MeshBasicMaterial({ map: posterTexture(station, index), toneMapped: false }));
    face.position.set(0, 5.4, 0.22);
    const box = new THREE.Mesh(new THREE.BoxGeometry(5.7, 8.3, 0.4), frameMat);
    box.position.y = 5.4;
    box.castShadow = true;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.3, 0.3), frameMat);
    post.position.y = 0.65;
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.08), new THREE.MeshBasicMaterial({ color: station.color, toneMapped: false }));
    strip.position.set(0, 1.42, 0.22);
    const halo = sprite(station.color, 1, 0.18);
    halo.scale.set(10, 12, 1);
    halo.position.set(0, 5.4, 0.6);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(6, 5),
      new THREE.MeshBasicMaterial({ map: glow, color: station.color, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0.06, 2);
    group.add(box, face, post, strip, halo, floor);
    group.position.set(x, 0, z);
    group.rotation.y = facing;
    scene.add(group);
    // posters face sideways, so the frame runs along z
    solids.push({ x0: x - 0.3, x1: x + 0.3, z0: z - 2.9, z1: z + 2.9, h: 10 });
    const front = new THREE.Vector3(Math.sin(facing), 0, Math.cos(facing)).multiplyScalar(3.2).add(new THREE.Vector3(x, 0, z));
    return { station, front, halo };
  });

  /* the seaside, a café and street furniture */
  const propsCtx = { scene, glow, lowPower, person: (look: Look) => makePerson(look) };
  const music = buildMusic(propsCtx);
  const extras = [buildBeach(propsCtx), buildCafe(propsCtx), buildStreet(propsCtx), music];
  for (const e of extras) solids.push(...e.solids);

  /* traffic: cross streets stop at the boulevard lights, side roads run down to the coast */
  const carColors = ["#d9dde6", "#1c1f27", "#b3262f", "#2a4e8f", "#e2b33c", "#5d6672", "#f1f1ef"];
  const cr = rng(31);
  type Car = { mesh: THREE.Group; road: "cross" | "side" | "coast"; axis: "x" | "z"; dir: number; lane: number; cruise: number; v: number };
  const cars: Car[] = [];
  const face = (c: Car) => {
    c.mesh.rotation.y = c.axis === "x" ? (c.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : c.dir > 0 ? 0 : Math.PI;
  };
  const toSideRoad = (c: Car, z: number) => {
    const sx = SIDE_X[Math.floor(cr() * SIDE_X.length)];
    Object.assign(c, { road: "side", axis: "z", dir: 1, lane: sx - 3 });
    c.mesh.position.set(c.lane, 0, z);
    face(c);
  };
  for (let i = 0; i < (lowPower ? 14 : 26); i++) {
    const mesh = makeCar(carColors[i % carColors.length]);
    const cruise = 9 + cr() * 6;
    const car: Car = { mesh, road: "cross", axis: "x", dir: 1, lane: 0, cruise, v: cruise };
    if (i % 3 !== 0) {
      car.dir = cr() < 0.5 ? 1 : -1;
      car.lane = CROSS_Z[i % CROSS_Z.length] + car.dir * 3;
      mesh.position.set(CITY.x0 + cr() * (CITY.x1 - CITY.x0), 0, car.lane);
      face(car);
    } else toSideRoad(car, CITY.z0 + cr() * (COAST_Z - CITY.z0));
    cars.push(car);
    scene.add(mesh);
  }
  const driveCars = (dt: number) => {
    const light = trafficLight(elapsed);
    for (const c of cars) {
      const p = c.mesh.position;
      const at = c.axis === "x" ? p.x : p.z;
      let target = c.cruise;
      if (c.road === "cross" && light !== "green") {
        const stopLine = -c.dir * (BOULEVARD + 5);
        const gap = (stopLine - (at + c.dir * 2.2)) * c.dir;
        if (gap > (light === "yellow" ? 2 : -0.5) && gap < 14) target = Math.min(target, Math.max(0, gap * 1.4));
      }
      // keep a gap to the car in front
      for (const o of cars) {
        if (o === c || o.axis !== c.axis || o.dir !== c.dir || o.lane !== c.lane) continue;
        const ahead = ((c.axis === "x" ? o.mesh.position.x : o.mesh.position.z) - at) * c.dir;
        if (ahead > 0 && ahead < 12) target = Math.min(target, Math.max(0, (ahead - 6) * 1.5));
      }
      c.v += (target - c.v) * Math.min(1, dt * 3);
      if (c.axis === "x") p.x += c.dir * c.v * dt;
      else p.z += c.dir * c.v * dt;

      if (c.road === "cross") {
        if (p.x > CITY.x1 + 10) p.x = CITY.x0 - 10;
        if (p.x < CITY.x0 - 10) p.x = CITY.x1 + 10;
      } else if (c.road === "side" && p.z >= COAST_Z - 3) {
        // turn onto the coast road, away from the boulevard
        c.road = "coast";
        c.axis = "x";
        c.dir = Math.sign(p.x) || 1;
        c.lane = COAST_Z + c.dir * 3;
        p.z = c.lane;
        face(c);
      } else if (c.road === "coast" && Math.abs(p.x) > CITY.x1 + 12) toSideRoad(c, CITY.z0 - 10);
    }
  };

  /* player */
  const player = makePerson(ME, nameTag());
  scene.add(player.group);
  const pos = SPAWN.clone();
  let vy = 0;
  let grounded = true;
  let facing = Math.PI;
  let walk = 0;

  /* health: cars hurt */
  const MAX_HEALTH = 100;
  let health = MAX_HEALTH;
  let lastHit = -10;
  let downUntil = 0;
  let down = false;
  let fall = 0;
  const knock = new THREE.Vector3();
  const splatTextures = [1, 2, 3].map(splatTexture);
  const splats: { mesh: THREE.Mesh; born: number }[] = [];
  const dropGeo = new THREE.SphereGeometry(0.06, 6, 4);
  const dropMat = new THREE.MeshStandardMaterial({ color: "#9b0f18", roughness: 0.3 });
  const drops: { mesh: THREE.Mesh; v: THREE.Vector3; born: number }[] = [];

  const bleed = (x: number, z: number, size: number) => {
    const mat = new THREE.MeshBasicMaterial({
      map: splatTextures[splats.length % splatTextures.length],
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
    mesh.rotation.set(-Math.PI / 2, 0, Math.random() * Math.PI * 2);
    mesh.position.set(x, 0.07, z);
    scene.add(mesh);
    splats.push({ mesh, born: elapsed });
    if (splats.length > 30) {
      const old = splats.shift()!;
      scene.remove(old.mesh);
      old.mesh.geometry.dispose();
      (old.mesh.material as THREE.Material).dispose();
    }
  };

  const hurt = (car: { mesh: THREE.Group; axis: "x" | "z"; dir: number }) => {
    lastHit = elapsed;
    health = Math.max(0, health - 34);
    const travel = car.axis === "x" ? new THREE.Vector3(car.dir, 0, 0) : new THREE.Vector3(0, 0, car.dir);
    const away = new THREE.Vector3(pos.x - car.mesh.position.x, 0, pos.z - car.mesh.position.z);
    away.addScaledVector(travel, -away.dot(travel)).normalize();
    knock.copy(travel).multiplyScalar(13).addScaledVector(away, 6);
    vy = 6.5;
    grounded = false;
    bleed(pos.x, pos.z, 2.2);
    if (!reducedMotion)
      for (let i = 0; i < 22; i++) {
        const mesh = new THREE.Mesh(dropGeo, dropMat);
        mesh.position.set(pos.x, 1.2, pos.z);
        const v = new THREE.Vector3((Math.random() - 0.5) * 6, 2 + Math.random() * 5, (Math.random() - 0.5) * 6).addScaledVector(travel, 4);
        scene.add(mesh);
        drops.push({ mesh, v, born: elapsed });
      }
    opts.onHealth?.(health, true);
    if (health <= 0) {
      down = true;
      downUntil = elapsed + 2.6;
      opts.onKnockout?.(true);
    }
  };

  /* people walking around the city */
  const skins = ["#f1c7a5", "#d9a07a", "#b9794f", "#8d5a3b", "#5e3b28", "#e8b48f"];
  const tops = ["#b33a3a", "#e0e2e8", "#2f6b4f", "#d4a017", "#1f1f24", "#6a4c9c", "#3b6fb6", "#c76a2b", "#8a8f99", "#e86f9c"];
  const bottoms = ["#262a33", "#3d4f6e", "#5a4a3a", "#1b1d22", "#7b7f88", "#2e3f2e"];
  const hairs = ["#16110d", "#3b2414", "#6b4423", "#c9a26b", "#8a8a8a", "#0d0d0d"];
  type Walker = {
    body: ReturnType<typeof makePerson>;
    a: THREE.Vector3;
    b: THREE.Vector3;
    t: number;
    dir: number;
    speed: number;
    rest: number;
    stride: number;
    moving: boolean;
  };
  // straight paths they pace up and down: boulevard lanes, sidewalks and the plaza
  const paths: [number, number, number, number][] = [];
  const segs: [number, number][] = [
    [104, 49],
    [31, 9],
    [-9, -31],
    [-49, -62],
  ];
  for (const [z0, z1] of segs) for (const x of [-4.5, -1.8, 1.8, 4.5]) paths.push([x, z0, x, z1]);
  for (const c of CROSS_Z)
    for (const side of [-1, 1]) {
      const z = c + side * (ROAD + 2.7);
      paths.push([21, z, 52, z], [-21, z, -52, z], [68, z, 102, z], [-68, z, -102, z]);
    }
  paths.push([-28, -52, 28, -52], [-20, -90, 20, -90], [-30, -58, -30, -96], [30, -58, 30, -96], [-10, -60, -10, -86], [10, -60, 10, -86]);
  // the seaside: the promenade, the sand and the pier
  paths.push([-120, PROMENADE.z0 + 1.3, 120, PROMENADE.z0 + 1.3], [120, PROMENADE.z1 - 1, -120, PROMENADE.z1 - 1]);
  paths.push([-110, PROMENADE.z1 + 16, MUSIC.x - MUSIC.r - 4, PROMENADE.z1 + 16], [-90, 157, 90, 157], [38, PROMENADE.z1 + 4, 38, PIER.z1 - 4]);

  const pr = rng(77);
  const pick = <T,>(list: T[]) => list[Math.floor(pr() * list.length)];
  const walkers: Walker[] = [];
  for (let i = 0; i < (lowPower ? 18 : 36); i++) {
    const [ax, az, bx, bz] = paths[i % paths.length];
    const body = makePerson({ skin: pick(skins), top: pick(tops), pants: pick(bottoms), shoes: pick(["#eceef2", "#1b1b1f", "#7a5236"]), hair: pick(hairs) });
    body.group.scale.setScalar(0.84 + pr() * 0.12);
    if (lowPower) body.group.traverse((o) => (o.castShadow = false));
    scene.add(body.group);
    walkers.push({
      body,
      a: new THREE.Vector3(ax, 0, az),
      b: new THREE.Vector3(bx, 0, bz),
      t: pr(),
      dir: pr() < 0.5 ? 1 : -1,
      speed: 1.1 + pr() * 0.7,
      rest: 0,
      stride: pr() * 10,
      moving: false,
    });
  }
  const step = new THREE.Vector3();
  const updateWalkers = (dt: number) => {
    for (const w of walkers) {
      const length = w.a.distanceTo(w.b);
      const here = step.lerpVectors(w.a, w.b, w.t);
      const blocked = Math.hypot(here.x - pos.x, here.z - pos.z) < 1.3;
      let moving = false;
      if (w.rest > 0) w.rest -= dt;
      else if (!blocked) {
        w.t += (w.dir * w.speed * dt) / length;
        moving = true;
        if (w.t > 1 || w.t < 0) {
          // turn around at the end, sometimes after a short pause
          w.t = Math.min(1, Math.max(0, w.t));
          w.dir *= -1;
          if (pr() < 0.5) w.rest = 1 + pr() * 3;
        } else if (pr() < dt * 0.04) w.rest = 1.5 + pr() * 3;
      }
      const g = w.body.group;
      g.position.copy(step.lerpVectors(w.a, w.b, w.t));
      g.position.y = groundAt(g.position.x, g.position.z);
      const heading = Math.atan2((w.b.x - w.a.x) * w.dir, (w.b.z - w.a.z) * w.dir);
      let diff = heading - g.rotation.y;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      g.rotation.y += diff * Math.min(1, dt * 6);
      w.moving = moving;
      if (moving) w.stride += dt * w.speed * 5.2;
      const swing = moving ? Math.sin(w.stride) * 0.55 : 0;
      const ease = Math.min(1, dt * 10);
      w.body.armL.rotation.x += (swing - w.body.armL.rotation.x) * ease;
      w.body.armR.rotation.x += (-swing - w.body.armR.rotation.x) * ease;
      w.body.legL.rotation.x += (-swing - w.body.legL.rotation.x) * ease;
      w.body.legR.rotation.x += (swing - w.body.legR.rotation.x) * ease;
    }
  };

  /* dogs and cats */
  const ar = rng(55);
  // some walkers have a dog on a leash
  const leashMat = new THREE.LineBasicMaterial({ color: "#c0392b" });
  const leashed = walkers
    .filter((_, i) => i % 5 === 1)
    .map((w, i) => {
      const pet = makeDog(DOG_COATS[i % DOG_COATS.length], 0.8 + ar() * 0.4);
      const leash = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), leashMat);
      leash.frustumCulled = false;
      scene.add(pet.group, leash);
      return { w, pet, leash };
    });
  // dogs off the leash on the sand and in the plaza; they come over to say hello
  const freeDogs = [
    [-40, PROMENADE.z1 + 14],
    [112, PROMENADE.z1 + 24],
    [-14, -58],
  ].map(([x, z], i) => {
    const pet = makeDog(DOG_COATS[(i + 2) % DOG_COATS.length], 1 + ar() * 0.2);
    pet.group.position.set(x, 0, z);
    scene.add(pet.group);
    return { pet, home: new THREE.Vector3(x, 0, z), target: new THREE.Vector3(x, 0, z), wait: ar() * 3 };
  });
  // cats: some sit on benches, walls and the fountain rim, others wander and run from you
  const catSpots: [number, number, number, boolean][] = [
    [-11.2, 0.55, 99 + 0.3, false],
    [11.2, 0.55, 77, false],
    [0, 0.7, -72 + FOUNTAIN.r - 0.2, false],
    [-44, 0, 107, true],
    [-80, 0.05, PROMENADE.z0 + 2.5, false],
    [24, 0, 52, true],
    [-30, 0, -50, true],
    [114, 0, PROMENADE.z1 + 10, true],
  ];
  const cats = catSpots.map(([x, y, z, roams], i) => {
    const pet = makeCat(CAT_COATS[i % CAT_COATS.length], 0.9 + ar() * 0.25);
    pet.group.position.set(x, y, z);
    pet.group.rotation.y = ar() * Math.PI * 2;
    scene.add(pet.group);
    return { pet, home: new THREE.Vector3(x, y, z), target: new THREE.Vector3(x, y, z), roams, wait: ar() * 4, fleeing: 0 };
  });

  const turnToward = (g: THREE.Object3D, dx: number, dz: number, dt: number, rate = 8) => {
    let diff = Math.atan2(dx, dz) - g.rotation.y;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    g.rotation.y += diff * Math.min(1, dt * rate);
  };
  // move toward a target; returns the speed actually used
  const stepToward = (g: THREE.Object3D, target: THREE.Vector3, speed: number, dt: number) => {
    const dx = target.x - g.position.x;
    const dz = target.z - g.position.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.15) return 0;
    const s = Math.min(speed, d / Math.max(dt, 1e-3));
    g.position.x += (dx / d) * s * dt;
    g.position.z += (dz / d) * s * dt;
    turnToward(g, dx, dz, dt);
    return s;
  };

  const updatePets = (dt: number, t: number) => {
    const hand = new THREE.Vector3();
    for (const { w, pet, leash } of leashed) {
      const g = w.body.group;
      const h = g.rotation.y;
      // walk beside and a little ahead of the owner
      pet.group.position.set(g.position.x - Math.cos(h) * 0.9 + Math.sin(h) * 0.5, g.position.y, g.position.z + Math.sin(h) * 0.9 + Math.cos(h) * 0.5);
      pet.group.rotation.y = h;
      animatePet(pet, w.moving ? w.speed : 0, dt, t, !w.moving && w.rest > 1);
      hand.set(g.position.x - Math.cos(h) * 0.32, g.position.y + 0.85, g.position.z + Math.sin(h) * 0.32);
      const collar = pet.group.position.clone().add(new THREE.Vector3(Math.sin(h) * 0.35, 0.42, Math.cos(h) * 0.35));
      const lp = leash.geometry.attributes.position as THREE.BufferAttribute;
      lp.setXYZ(0, hand.x, hand.y, hand.z);
      lp.setXYZ(1, collar.x, collar.y, collar.z);
      lp.needsUpdate = true;
    }

    for (const d of freeDogs) {
      const g = d.pet.group;
      const toYou = Math.hypot(pos.x - g.position.x, pos.z - g.position.z);
      let speed = 0;
      if (playing && toYou < 9 && toYou > 1.6) {
        // trot over to you
        d.target.set(pos.x, 0, pos.z);
        speed = stepToward(g, d.target, toYou > 4 ? 6 : 3, dt);
      } else if (playing && toYou <= 1.6) {
        turnToward(g, pos.x - g.position.x, pos.z - g.position.z, dt);
      } else if (d.wait > 0) d.wait -= dt;
      else {
        speed = stepToward(g, d.target, 3.2, dt);
        if (speed === 0) {
          d.target.set(d.home.x + (ar() - 0.5) * 16, 0, d.home.z + (ar() - 0.5) * 10);
          d.wait = 1 + ar() * 3;
        }
      }
      animatePet(d.pet, speed, dt, t, speed === 0 && toYou > 9 && d.wait > 1.5, toYou < 3);
    }

    for (const c of cats) {
      const g = c.pet.group;
      const toYou = Math.hypot(pos.x - g.position.x, pos.z - g.position.z);
      let speed = 0;
      if (c.roams && playing && toYou < 3 && c.fleeing <= 0) {
        // too close: run off the other way
        const away = new THREE.Vector3(g.position.x - pos.x, 0, g.position.z - pos.z).normalize().multiplyScalar(6);
        c.target.copy(g.position).add(away);
        c.fleeing = 1.6;
      }
      if (c.fleeing > 0) {
        c.fleeing -= dt;
        speed = stepToward(g, c.target, 5.5, dt);
      } else if (c.roams) {
        if (c.wait > 0) c.wait -= dt;
        else {
          speed = stepToward(g, c.target, 0.9, dt);
          if (speed === 0) {
            c.target.set(c.home.x + (ar() - 0.5) * 8, 0, c.home.z + (ar() - 0.5) * 8);
            c.wait = 2 + ar() * 5;
          }
        }
      }
      // sitting cats watch you walk past
      if (!c.roams && playing && toYou < 6) turnToward(g, pos.x - g.position.x, pos.z - g.position.z, dt, 2);
      animatePet(c.pet, speed, dt, t, speed === 0);
    }
  };

  /* camera rig */
  let yaw = 0;
  let pitch = 0.28;
  let dist = 8;
  let playing = false;
  let tween = 0;
  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3();
  const fromPos = new THREE.Vector3();
  const fromLook = new THREE.Vector3();

  /* input */
  const keys = new Set<string>();
  let near: Station | null = null;
  let zone: "music" | null = null;
  function openNearest() {
    if (near) opts.onOpen(near);
  }
  const onKeyDown = (e: KeyboardEvent) => {
    if (!playing) return;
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
    (document.activeElement as HTMLElement | null)?.blur?.();
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: PointerEvent) => {
    if (!dragging || !playing) return;
    yaw -= (e.clientX - lastX) * 0.006;
    pitch = Math.min(1.2, Math.max(0.04, pitch + (e.clientY - lastY) * 0.004));
    lastX = e.clientX;
    lastY = e.clientY;
  };
  const onPointerUp = () => {
    dragging = false;
  };
  const onWheel = (e: WheelEvent) => {
    if (!playing) return;
    e.preventDefault();
    dist = Math.min(20, Math.max(4, dist + e.deltaY * 0.01));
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
  const R = 0.35;
  const hits = (x: number, z: number, y: number) =>
    x < CITY.x0 || x > CITY.x1 || z < CITY.z0 || (z > WADE_Z && !onPier(x, z)) || (onPier(x, z) && z > PIER.z1 - 1) ||
    solids.some((b) => y < b.h && x > b.x0 - R && x < b.x1 + R && z > b.z0 - R && z < b.z1 + R);
  const insideSolid = (p: THREE.Vector3) => solids.some((b) => p.y < b.h + 0.5 && p.x > b.x0 - 0.4 && p.x < b.x1 + 0.4 && p.z > b.z0 - 0.4 && p.z < b.z1 + 0.4);

  /* resize */
  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < 640 ? 66 : 55;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  /* loop */
  const clock = new THREE.Clock();
  const move = new THREE.Vector3();
  const goalPos = new THREE.Vector3();
  const goalLook = new THREE.Vector3();
  const probe = new THREE.Vector3();
  let elapsed = 0;
  let coordsAt = 0;
  let frame = 0;

  const follow = () => {
    goalLook.set(pos.x, pos.y + 1.7, pos.z);
    goalPos.set(
      goalLook.x + Math.sin(yaw) * Math.cos(pitch) * dist,
      goalLook.y + Math.sin(pitch) * dist,
      goalLook.z + Math.cos(yaw) * Math.cos(pitch) * dist,
    );
    // pull the camera in front of any wall between it and the player
    for (let i = 1; i <= 12; i++) {
      probe.lerpVectors(goalLook, goalPos, i / 12);
      if (insideSolid(probe)) {
        goalPos.lerpVectors(goalLook, goalPos, Math.max(0.15, (i - 1) / 12));
        break;
      }
    }
    if (goalPos.y < 0.6) goalPos.y = 0.6;
  };

  const tick = () => {
    frame = requestAnimationFrame(tick);
    const dt = Math.min(clock.getDelta(), 0.05);
    elapsed += dt;

    if (playing) {
      const ctl = down ? 0 : 1;
      const ix = ctl * ((keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0) - (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0) + input.moveX);
      const iz = ctl * ((keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0) - (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) + input.moveZ);
      move.set(Math.cos(yaw) * ix + Math.sin(yaw) * iz, 0, -Math.sin(yaw) * ix + Math.cos(yaw) * iz);
      const amount = Math.min(1, move.length());
      if (amount > 0.05) move.normalize();
      else move.set(0, 0, 0);
      const speed = keys.has("ShiftLeft") || keys.has("ShiftRight") ? 11 : 6;

      const nx = pos.x + move.x * speed * amount * dt;
      if (!hits(nx, pos.z, pos.y)) pos.x = nx;
      const nz = pos.z + move.z * speed * amount * dt;
      if (!hits(pos.x, nz, pos.y)) pos.z = nz;

      // knocked back by a car
      if (knock.lengthSq() > 0.01) {
        const kx = pos.x + knock.x * dt;
        if (!hits(kx, pos.z, pos.y)) pos.x = kx;
        else knock.x = 0;
        const kz = pos.z + knock.z * dt;
        if (!hits(pos.x, kz, pos.y)) pos.z = kz;
        else knock.z = 0;
        knock.multiplyScalar(Math.exp(-4 * dt));
      }

      if (!down && (keys.has("Space") || input.jump) && grounded) {
        vy = 7.5;
        grounded = false;
      }
      vy -= 24 * dt;
      const floor = groundAt(pos.x, pos.z);
      pos.y = Math.max(floor, pos.y + vy * dt);
      if (pos.y === floor) {
        vy = 0;
        grounded = true;
      }

      if (amount > 0.05) {
        let diff = Math.atan2(move.x, move.z) - facing;
        diff = Math.atan2(Math.sin(diff), Math.cos(diff));
        facing += diff * Math.min(1, dt * 12);
      }
      walk += dt * (amount > 0.05 ? speed * 1.5 : 0);
      const swing = amount > 0.05 && grounded ? Math.sin(walk) * 0.7 * amount : 0;
      const ease = Math.min(1, dt * 14);
      player.armL.rotation.x += (swing - player.armL.rotation.x) * ease;
      player.armR.rotation.x += (-swing - player.armR.rotation.x) * ease;
      player.legL.rotation.x += (-swing - player.legL.rotation.x) * ease;
      player.legR.rotation.x += (swing - player.legR.rotation.x) * ease;

      // cars: a hit costs a third of your health
      if (!down && elapsed - lastHit > 1.2 && pos.y < 1.3) {
        for (const c of cars) {
          const dx = pos.x - c.mesh.position.x;
          const dz = pos.z - c.mesh.position.z;
          const along = c.axis === "x" ? dx : dz;
          const across = c.axis === "x" ? dz : dx;
          if (c.v > 2 && Math.abs(along) < 2.1 + R && Math.abs(across) < 0.95 + R) {
            hurt(c);
            break;
          }
        }
      }
      if (down && elapsed > downUntil) {
        down = false;
        health = MAX_HEALTH;
        pos.copy(SPAWN);
        knock.set(0, 0, 0);
        facing = Math.PI;
        yaw = 0;
        opts.onKnockout?.(false);
        opts.onHealth?.(health, false);
      } else if (!down && health < MAX_HEALTH && elapsed - lastHit > 4) {
        health = Math.min(MAX_HEALTH, health + 8 * dt);
        opts.onHealth?.(health, false);
      }
      // drip while hurt
      if (!down && health < 50 && Math.random() < dt * (health < 34 ? 2.5 : 1)) bleed(pos.x, pos.z, 0.5 + Math.random() * 0.4);

      let best: Station | null = null;
      let bestD = 4.2;
      for (const p of posters) {
        const d = Math.hypot(p.front.x - pos.x, p.front.z - pos.z);
        if (d < bestD) {
          bestD = d;
          best = p.station;
        }
      }
      if (best !== near) {
        near = best;
        opts.onNear(near);
      }
      const nowZone = Math.hypot(pos.x - MUSIC.x, pos.z - MUSIC.z) < MUSIC.r + 1 ? "music" : null;
      if (nowZone !== zone) {
        zone = nowZone;
        opts.onZone?.(zone);
      }
      if (opts.onCoords && elapsed - coordsAt > 0.1) {
        coordsAt = elapsed;
        opts.onCoords(pos.x, pos.y, pos.z);
      }
    }

    player.group.position.copy(pos);
    player.group.rotation.y = facing;
    fall += ((down ? 1 : 0) - fall) * Math.min(1, dt * 8);
    player.group.rotation.x = -fall * Math.PI * 0.48;
    player.group.position.y += fall * 0.25;

    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      d.v.y -= 22 * dt;
      d.mesh.position.addScaledVector(d.v, dt);
      if (d.mesh.position.y < 0.06) {
        if (Math.random() < 0.25) bleed(d.mesh.position.x, d.mesh.position.z, 0.35 + Math.random() * 0.4);
        scene.remove(d.mesh);
        drops.splice(i, 1);
      }
    }
    for (const sp of splats) {
      const age = elapsed - sp.born;
      (sp.mesh.material as THREE.MeshBasicMaterial).opacity = age < 14 ? 1 : Math.max(0, 1 - (age - 14) / 4);
    }
    moonLight.position.set(pos.x - 40, 80, pos.z - 60);
    moonLight.target.position.set(pos.x, 0, pos.z);

    if (!playing) {
      // a slow drift up the boulevard, toward the name wall
      const t = reducedMotion ? 0 : (elapsed * 2.2) % 70;
      camPos.set(Math.sin(elapsed * 0.12) * (reducedMotion ? 0 : 6), 15, 118 - t);
      camLook.set(0, 9, -40 - t);
    } else {
      follow();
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

    updateWalkers(reducedMotion ? 0 : dt);
    updatePets(reducedMotion ? 0 : dt, elapsed);
    for (const e of extras) e.update(reducedMotion ? 0 : elapsed, reducedMotion ? 0 : dt);

    if (!reducedMotion) {
      driveCars(dt);
      const blink = Math.sin(elapsed * 3) > 0.6;
      for (const b of beacons) b.visible = blink;
      (ring.material as THREE.MeshBasicMaterial).opacity = 0.35 + Math.sin(elapsed * 1.5) * 0.15;
    }
    for (const p of posters) {
      const m = p.halo.material as THREE.SpriteMaterial;
      m.opacity += ((p.station === near ? 0.45 : 0.18) - m.opacity) * Math.min(1, dt * 6);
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
    },
    openNearest,
    setMusic: (playing) => music.setEnergy(playing),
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
          const mm = m as THREE.MeshStandardMaterial;
          mm.map?.dispose();
          mm.emissiveMap?.dispose();
          m.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
