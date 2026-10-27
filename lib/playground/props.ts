import * as THREE from "three";
import {
  BOULEVARD,
  CAFE,
  CITY,
  COAST_Z,
  CROSS_Z,
  FONT,
  FOUNTAIN,
  MUSIC,
  PIER,
  PROMENADE,
  ROAD,
  SHORE_Z,
  SIDE_X,
  SPOTS,
  canvasTexture,
  rng,
  trafficLight,
  type Box,
} from "./layout";

// The everyday parts of the city: a beach, a café and street furniture.

type Look = { skin: string; top: string; pants: string; shoes: string; hair: string };
type Person = { group: THREE.Group; armL: THREE.Group; armR: THREE.Group; legL: THREE.Group; legR: THREE.Group };

export type PropsContext = {
  scene: THREE.Scene;
  glow: THREE.Texture;
  lowPower: boolean;
  person: (look: Look) => Person;
};

export type Props = { solids: Box[]; update: (elapsed: number, dt: number) => void };

const std = (color: string, roughness = 0.7, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, ...extra });

// small props skip the shadow pass; the big ones opt in with shadow()
function mesh(geo: THREE.BufferGeometry, mat: THREE.Material | THREE.Material[], x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
}

function shadow<T extends THREE.Object3D>(o: T) {
  o.traverse((c) => (c.castShadow = true));
  return o;
}

function flatPlane(w: number, d: number, mat: THREE.Material, x: number, y: number, z: number) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, y, z);
  m.receiveShadow = true;
  return m;
}

function repeatTexture(tex: THREE.Texture, u: number, v: number) {
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(u, v);
  return tex;
}

function signTexture(text: string, color: string, font: string, w = 512, h = 160) {
  return canvasTexture(w, h, (ctx) => {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = font;
    ctx.shadowColor = color;
    ctx.shadowBlur = 24;
    ctx.fillStyle = color;
    ctx.fillText(text, w / 2, h / 2 + 4);
    ctx.shadowBlur = 8;
    ctx.fillStyle = "#fff8ee";
    ctx.fillText(text, w / 2, h / 2 + 4);
  });
}

/* ---------- beach ---------- */

function palm(height: number, lean: number, trunk: THREE.Material, leaf: THREE.Material, nut: THREE.Material) {
  const g = new THREE.Group();
  const stem = mesh(new THREE.CylinderGeometry(0.16, 0.26, height, 8), trunk);
  stem.geometry.translate(0, height / 2, 0);
  stem.position.set(0, 0, 0);
  stem.rotation.z = lean;
  g.add(stem);
  const top = new THREE.Vector3(-Math.sin(lean) * height, Math.cos(lean) * height, 0);
  const frondGeo = new THREE.ConeGeometry(0.42, 3.4, 4);
  frondGeo.translate(0, 1.7, 0);
  for (let i = 0; i < 8; i++) {
    const f = mesh(frondGeo, leaf, top.x, top.y, top.z);
    f.scale.set(1, 1, 0.18);
    f.rotation.order = "YXZ";
    f.rotation.y = (i / 8) * Math.PI * 2;
    f.rotation.x = 1.75 + (i % 2) * 0.25;
    g.add(f);
  }
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    g.add(mesh(new THREE.SphereGeometry(0.15, 8, 6), nut, top.x + Math.cos(a) * 0.22, top.y - 0.2, top.z + Math.sin(a) * 0.22));
  }
  return g;
}

export function buildBeach({ scene, glow, lowPower, person }: PropsContext): Props {
  const solids: Box[] = [];
  const r = rng(404);
  const W = CITY.x1 - CITY.x0 + 40;

  // coast road, with a crossing from the boulevard to the promenade
  const marks = new THREE.MeshBasicMaterial({ color: "#c9cbd3", transparent: true, opacity: 0.55 });
  for (let x = CITY.x0; x < CITY.x1; x += 6) if (Math.abs(x) > BOULEVARD + 2) scene.add(flatPlane(2.6, 0.18, marks, x, 0.04, COAST_Z));
  for (let x = -BOULEVARD + 1; x < BOULEVARD; x += 1.6) scene.add(flatPlane(0.8, 2.2, marks, x, 0.04, COAST_Z));

  // boardwalk promenade
  const wood = canvasTexture(128, 128, (ctx) => {
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 ? "#6b4a33" : "#75523a";
      ctx.fillRect(0, i * 16, 128, 15);
      ctx.fillStyle = "#4a3324";
      ctx.fillRect(0, i * 16 + 15, 128, 1);
    }
  });
  const deck = std("#ffffff", 0.85, { map: repeatTexture(wood, W / 4, (PROMENADE.z1 - PROMENADE.z0) / 2) });
  scene.add(flatPlane(W, PROMENADE.z1 - PROMENADE.z0, deck, 0, 0.05, (PROMENADE.z0 + PROMENADE.z1) / 2));

  // sand, darker where it's wet
  const sandTex = canvasTexture(128, 128, (ctx) => {
    const sr = rng(5);
    ctx.fillStyle = "#c9ae7c";
    ctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = sr() < 0.5 ? "#b89b69" : "#d8c08f";
      ctx.fillRect(sr() * 128, sr() * 128, 1.5, 1.5);
    }
  });
  const sandDepth = SHORE_Z + 20 - PROMENADE.z1;
  scene.add(flatPlane(W, sandDepth, std("#ffffff", 0.95, { map: repeatTexture(sandTex, W / 6, sandDepth / 6) }), 0, 0.03, PROMENADE.z1 + sandDepth / 2));
  scene.add(flatPlane(W, 8, std("#7d6a4c", 0.4, { transparent: true, opacity: 0.6 }), 0, 0.045, SHORE_Z - 1));

  // the sea: a wavy plane, flat shaded so the facets catch the moon
  const segX = lowPower ? 70 : 140;
  const segZ = lowPower ? 30 : 60;
  const seaGeo = new THREE.PlaneGeometry(1400, 700, segX, segZ);
  seaGeo.rotateX(-Math.PI / 2);
  seaGeo.translate(0, 0, SHORE_Z + 350);
  const sea = new THREE.Mesh(seaGeo, std("#123b5e", 0.18, { metalness: 0.35, flatShading: true, transparent: true, opacity: 0.94 }));
  sea.receiveShadow = true;
  scene.add(sea);
  const seaPos = seaGeo.attributes.position as THREE.BufferAttribute;
  const seaBase = Float32Array.from(seaPos.array as Float32Array);

  const foam = new THREE.Mesh(
    new THREE.PlaneGeometry(1400, 2.4),
    new THREE.MeshBasicMaterial({ color: "#e8f2ff", transparent: true, opacity: 0.45, depthWrite: false }),
  );
  foam.rotation.x = -Math.PI / 2;
  scene.add(foam);

  // pier with lamps
  const pierMat = std("#ffffff", 0.85, { map: repeatTexture(wood.clone(), 2, (PIER.z1 - PIER.z0) / 2) });
  const pierDeck = mesh(new THREE.BoxGeometry(PIER.x1 - PIER.x0, 0.3, PIER.z1 - PIER.z0), pierMat, (PIER.x0 + PIER.x1) / 2, PIER.y - 0.15, (PIER.z0 + PIER.z1) / 2);
  scene.add(pierDeck);
  const postMat = std("#3b2a1e", 0.9);
  const lampMat = new THREE.MeshBasicMaterial({ color: "#ffe2b0" });
  for (let z = PIER.z0 + 4; z < PIER.z1; z += 8) {
    for (const x of [PIER.x0 + 0.2, PIER.x1 - 0.2]) {
      scene.add(mesh(new THREE.CylinderGeometry(0.18, 0.18, 3, 6), postMat, x, -1, z));
      scene.add(mesh(new THREE.BoxGeometry(0.12, 1, 0.12), postMat, x, PIER.y + 0.5, z));
    }
    if ((z - PIER.z0) % 16 === 4) {
      const x = PIER.x1 - 0.4;
      scene.add(mesh(new THREE.CylinderGeometry(0.07, 0.09, 4, 6), std("#2b2f38", 0.5, { metalness: 0.6 }), x, PIER.y + 2, z));
      const bulb = mesh(new THREE.SphereGeometry(0.22, 10, 8), lampMat, x, PIER.y + 4.1, z);
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: "#ffcf8f", transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }));
      halo.scale.setScalar(3);
      halo.position.copy(bulb.position);
      scene.add(bulb, halo);
    }
  }
  // rails along both sides of the pier
  for (const x of [PIER.x0 + 0.2, PIER.x1 - 0.2]) scene.add(mesh(new THREE.BoxGeometry(0.1, 0.1, PIER.z1 - PIER.z0), postMat, x, PIER.y + 1, (PIER.z0 + PIER.z1) / 2));

  // palms along the promenade and on the sand
  const trunk = std("#7a5a3c", 0.9);
  const leaf = std("#2f7a46", 0.75, { flatShading: true, side: THREE.DoubleSide });
  const nut = std("#4a3320", 0.8);
  const palms: [number, number][] = [];
  for (let x = CITY.x0 + 6; x < CITY.x1; x += 15) if (Math.abs(x) > BOULEVARD + 3 && Math.abs(x - 38) > 6) palms.push([x, PROMENADE.z1 + 1.5]);
  for (let i = 0; i < 14; i++) palms.push([CITY.x0 + 10 + r() * (CITY.x1 - CITY.x0 - 20), PROMENADE.z1 + 6 + r() * 20]);
  for (const [x, z] of palms) {
    if (Math.abs(x - 38) < 6 || Math.hypot(x - MUSIC.x, z - MUSIC.z) < MUSIC.r + 6) continue;
    const p = shadow(palm(6 + r() * 3, (r() - 0.5) * 0.35, trunk, leaf, nut));
    p.position.set(x, 0, z);
    p.rotation.y = r() * Math.PI * 2;
    scene.add(p);
    solids.push({ x0: x - 0.35, x1: x + 0.35, z0: z - 0.35, z1: z + 0.35, h: 8 });
  }

  // umbrellas, loungers and towels
  const colors = ["#e4572e", "#f3a712", "#29b6c5", "#e84393", "#ffffff", "#4c6ef5"];
  const poleMat = std("#d8d8d8", 0.4, { metalness: 0.5 });
  const loungerMat = std("#f1ede4", 0.6);
  for (let i = 0; i < 22; i++) {
    const x = CITY.x0 + 14 + r() * (CITY.x1 - CITY.x0 - 28);
    const zBands = [PROMENADE.z1 + 8, PROMENADE.z1 + 20];
    const z = zBands[i % 2] + r() * 4;
    if (Math.abs(x - 38) < 7 || Math.abs(x - MUSIC.x) < MUSIC.r + 6) continue;
    const color = colors[i % colors.length];
    const g = new THREE.Group();
    g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 6), poleMat, 0, 1.3, 0));
    const canopy = mesh(new THREE.ConeGeometry(1.7, 0.6, 12, 1, true), std(color, 0.6, { side: THREE.DoubleSide }), 0, 2.5, 0);
    g.add(canopy);
    for (const side of [-1, 1]) {
      const l = mesh(new THREE.BoxGeometry(0.7, 0.15, 1.9), loungerMat, side * 0.9, 0.3, 1.4);
      const back = mesh(new THREE.BoxGeometry(0.7, 0.12, 0.7), loungerMat, side * 0.9, 0.55, 0.55);
      back.rotation.x = -0.7;
      g.add(l, back);
    }
    const towel = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.8), std(colors[(i + 2) % colors.length], 0.9));
    towel.rotation.x = -Math.PI / 2;
    towel.position.set(2.4, 0.06, 0.6);
    g.add(towel);
    g.position.set(x, 0, z);
    g.rotation.y = (r() - 0.5) * 0.6;
    scene.add(g);
  }

  // lifeguard tower
  const tower = new THREE.Group();
  const white = std("#f4f4f2", 0.5);
  const red = std("#d63031", 0.5);
  for (const [x, z] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ])
    tower.add(mesh(new THREE.BoxGeometry(0.15, 2.6, 0.15), white, x * 1.1, 1.3, z * 1.1));
  tower.add(mesh(new THREE.BoxGeometry(2.6, 0.15, 2.6), white, 0, 2.6, 0));
  tower.add(mesh(new THREE.BoxGeometry(2.2, 1.6, 2.2), red, 0, 3.5, -0.1));
  const roof = mesh(new THREE.ConeGeometry(2.1, 0.8, 4), white, 0, 4.7, -0.1);
  roof.rotation.y = Math.PI / 4;
  tower.add(roof);
  const ramp = mesh(new THREE.BoxGeometry(0.9, 0.1, 3.6), white, 0, 1.3, 2.6);
  ramp.rotation.x = 0.7;
  tower.add(ramp);
  tower.position.set(-60, 0, PROMENADE.z1 + 16);
  scene.add(shadow(tower));
  solids.push({ x0: -61.4, x1: -58.6, z0: PROMENADE.z1 + 14.6, z1: PROMENADE.z1 + 17.4, h: 5 });

  // a few people lying in the sun, or the moon
  const tones = ["#f1c7a5", "#b9794f", "#8d5a3b", "#e8b48f"];
  for (let i = 0; i < (lowPower ? 3 : 6); i++) {
    const p = person({ skin: tones[i % tones.length], top: colors[i % colors.length], pants: "#2b5c8a", shoes: "#e9e3d6", hair: "#2a1a10" });
    p.group.rotation.x = -Math.PI / 2;
    p.group.position.set(-100 + i * 34 + r() * 8, 0.18, PROMENADE.z1 + 30 + r() * 4);
    p.group.rotation.z = r() * Math.PI;
    p.armL.rotation.z = 0.5;
    p.armR.rotation.z = -0.5;
    scene.add(p.group);
  }

  return {
    solids,
    update(t) {
      const arr = seaPos.array as Float32Array;
      for (let i = 0; i < arr.length; i += 3) {
        const x = seaBase[i];
        const z = seaBase[i + 2];
        arr[i + 1] = Math.sin(x * 0.07 + t * 1.1) * 0.22 + Math.sin(z * 0.11 - t * 1.5) * 0.16 + Math.sin((x + z) * 0.04 + t * 0.6) * 0.18;
      }
      seaPos.needsUpdate = true;
      const wash = Math.sin(t * 0.7);
      foam.position.set(0, 0.12, SHORE_Z + 1 + wash * 1.6);
      (foam.material as THREE.MeshBasicMaterial).opacity = 0.3 + (1 - Math.abs(wash)) * 0.3;
    },
  };
}

/* ---------- café ---------- */

export function buildCafe({ scene, glow, person }: PropsContext): Props {
  const solids: Box[] = [];
  const b = { x0: CAFE.x0 + 4, x1: CAFE.x1 - 9, z0: CAFE.z0 + 4, z1: CAFE.z0 + 14, h: 8 };
  const w = b.x1 - b.x0;
  const cx = (b.x0 + b.x1) / 2;

  // brick building with a lit storefront facing the beach
  const brick = canvasTexture(128, 128, (ctx) => {
    ctx.fillStyle = "#4a2c24";
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 8)
      for (let x = (y / 8) % 2 ? -8 : 0; x < 128; x += 16) {
        ctx.fillStyle = (x + y) % 3 ? "#6b3a2c" : "#5c3326";
        ctx.fillRect(x + 1, y + 1, 14, 6);
      }
  });
  const wall = std("#ffffff", 0.9, { map: repeatTexture(brick, w / 4, b.h / 4) });
  scene.add(shadow(mesh(new THREE.BoxGeometry(w, b.h, b.z1 - b.z0), wall, cx, b.h / 2, (b.z0 + b.z1) / 2)));
  scene.add(mesh(new THREE.BoxGeometry(w + 0.6, 0.4, b.z1 - b.z0 + 0.6), std("#2a1c18", 0.8), cx, b.h + 0.2, (b.z0 + b.z1) / 2));
  solids.push({ ...b });

  const interior = canvasTexture(512, 128, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, "#ffd9a0");
    g.addColorStop(1, "#c77b3a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = "rgba(60,30,15,0.55)";
    for (let i = 0; i < 6; i++) ctx.fillRect(30 + i * 85, 70, 40, 58); // counters and stools
    ctx.fillStyle = "#2a1a12";
    for (let x = 0; x <= 512; x += 128) ctx.fillRect(x - 3, 0, 6, 128); // mullions
    ctx.fillRect(0, 0, 512, 6);
  });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w - 2, 3.2), new THREE.MeshBasicMaterial({ map: interior, toneMapped: false }));
  glass.position.set(cx, 1.9, b.z1 + 0.02);
  scene.add(glass);
  for (let i = 0; i < 3; i++) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6), new THREE.MeshBasicMaterial({ color: "#ffcf8a", toneMapped: false }));
    win.position.set(b.x0 + 3 + i * ((w - 6) / 2), 5.8, b.z1 + 0.02);
    scene.add(win);
  }

  // striped awning
  const stripes = canvasTexture(256, 64, (ctx) => {
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = i % 2 ? "#f2e8d5" : "#1f5c46";
      ctx.fillRect(i * 16, 0, 16, 64);
    }
  });
  const awning = new THREE.Mesh(new THREE.PlaneGeometry(w, 2.2), std("#ffffff", 0.8, { map: stripes, side: THREE.DoubleSide }));
  awning.position.set(cx, 3.95, b.z1 + 1);
  awning.rotation.x = -1.0;
  awning.castShadow = true;
  scene.add(awning);

  // neon sign
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(5, 2.2),
    new THREE.MeshBasicMaterial({ map: signTexture("Café", "#ff9f6b", `italic 700 110px Georgia, 'Times New Roman', serif`, 360, 160), transparent: true, toneMapped: false }),
  );
  sign.position.set(cx, 5.2, b.z1 + 0.06);
  scene.add(sign);
  const signGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: "#ff8a4c", transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }));
  signGlow.scale.set(8, 4, 1);
  signGlow.position.set(cx, 5.2, b.z1 + 0.6);
  scene.add(signGlow);

  // patio: deck, tables, chairs, umbrellas and string lights
  const patio = { x0: b.x0, x1: CAFE.x1, z0: b.z1 + 0.5, z1: CAFE.z1 - 0.5 };
  scene.add(flatPlane(patio.x1 - patio.x0, patio.z1 - patio.z0, std("#5a4030", 0.8), (patio.x0 + patio.x1) / 2, 0.05, (patio.z0 + patio.z1) / 2));
  const metal = std("#22242a", 0.4, { metalness: 0.6 });
  const top = std("#e9e4da", 0.4);
  const chairMat = std("#2f3a33", 0.6);
  const tables: [number, number][] = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) tables.push([patio.x0 + 3 + i * 6.5, patio.z0 + 2.2 + j * 3.6]);
  const looks: Look[] = [
    { skin: "#f1c7a5", top: "#c94f4f", pants: "#2a2f3a", shoes: "#eee", hair: "#6b4423" },
    { skin: "#8d5a3b", top: "#e0e2e8", pants: "#3d4f6e", shoes: "#222", hair: "#0d0d0d" },
    { skin: "#d9a07a", top: "#d4a017", pants: "#262a33", shoes: "#eee", hair: "#3b2414" },
    { skin: "#b9794f", top: "#3b6fb6", pants: "#5a4a3a", shoes: "#7a5236", hair: "#16110d" },
  ];
  tables.forEach(([x, z], i) => {
    scene.add(mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.06, 20), top, x, 0.95, z));
    scene.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.92, 6), metal, x, 0.47, z));
    scene.add(mesh(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffd59a" }), x, 1.05, z)); // candle
    for (const side of [-1, 1]) {
      const chair = new THREE.Group();
      chair.add(mesh(new THREE.BoxGeometry(0.5, 0.06, 0.5), chairMat, 0, 0.5, 0));
      chair.add(mesh(new THREE.BoxGeometry(0.5, 0.6, 0.06), chairMat, 0, 0.8, -0.24));
      for (const lx of [-0.2, 0.2]) for (const lz of [-0.2, 0.2]) chair.add(mesh(new THREE.BoxGeometry(0.04, 0.5, 0.04), metal, lx, 0.25, lz));
      chair.position.set(x + side * 1.05, 0, z);
      chair.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
      scene.add(chair);
      // a few people having coffee
      if ((i + (side > 0 ? 1 : 0)) % 3 === 0) {
        const p = person(looks[(i + side + 4) % looks.length]);
        p.group.position.set(x + side * 1.05, -0.38, z);
        p.group.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        p.legL.rotation.x = p.legR.rotation.x = -Math.PI / 2;
        p.armL.rotation.x = p.armR.rotation.x = -0.9;
        scene.add(p.group);
      }
    }
    solids.push({ x0: x - 1.4, x1: x + 1.4, z0: z - 0.7, z1: z + 0.7, h: 1.2 });
  });
  for (const [x, z] of [tables[1], tables[5]]) {
    scene.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 6), metal, x, 1.3, z));
    scene.add(mesh(new THREE.ConeGeometry(1.9, 0.55, 10, 1, true), std("#f2e8d5", 0.7, { side: THREE.DoubleSide }), x, 2.55, z));
  }
  const bulbMat = new THREE.MeshBasicMaterial({ color: "#ffd59a" });
  const bulbGeo = new THREE.SphereGeometry(0.07, 6, 4);
  for (const [x0, x1] of [
    [patio.x0, patio.x1],
  ])
    for (const z of [patio.z0 + 0.4, (patio.z0 + patio.z1) / 2, patio.z1 - 0.4]) {
      for (let i = 0; i <= 18; i++) {
        const t = i / 18;
        const x = x0 + (x1 - x0) * t;
        const y = 3.4 - Math.sin(t * Math.PI) * 0.6;
        scene.add(mesh(bulbGeo, bulbMat, x, y, z));
      }
      scene.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.4, 6), metal, x1, 1.7, z));
    }
  const patioGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(patio.x1 - patio.x0 + 4, patio.z1 - patio.z0 + 4),
    new THREE.MeshBasicMaterial({ map: glow, color: "#ffb866", transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  patioGlow.rotation.x = -Math.PI / 2;
  patioGlow.position.set((patio.x0 + patio.x1) / 2, 0.07, (patio.z0 + patio.z1) / 2);
  scene.add(patioGlow);

  return { solids, update() {} };
}

/* ---------- street furniture ---------- */

export function buildStreet({ scene, glow, lowPower }: PropsContext): Props {
  const solids: Box[] = [];
  const r = rng(808);
  const metal = std("#2b2f38", 0.45, { metalness: 0.6 });
  const onCross = (z: number, pad: number) => CROSS_Z.some((c) => Math.abs(z - c) < ROAD + pad);
  const nearPoster = (x: number, z: number) => SPOTS.some(([px, pz]) => Math.abs(px - x) < 5 && Math.abs(pz - z) < 6);

  // traffic lights at every boulevard crossing
  const lamp = {
    red: new THREE.MeshBasicMaterial({ color: "#ff2d3a" }),
    yellow: new THREE.MeshBasicMaterial({ color: "#ffb020" }),
    green: new THREE.MeshBasicMaterial({ color: "#2bff88" }),
  };
  const dim = { red: new THREE.Color("#3a0b0e"), yellow: new THREE.Color("#3a2a08"), green: new THREE.Color("#0b3a1e") };
  const bright = { red: new THREE.Color("#ff2d3a"), yellow: new THREE.Color("#ffb020"), green: new THREE.Color("#2bff88") };
  const lampGeo = new THREE.SphereGeometry(0.16, 10, 8);
  for (const c of CROSS_Z)
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const x = sx * (BOULEVARD + 0.6);
        const z = c + sz * (ROAD + 0.6);
        const g = new THREE.Group();
        g.add(mesh(new THREE.CylinderGeometry(0.09, 0.11, 4.4, 8), metal, 0, 2.2, 0));
        g.add(mesh(new THREE.BoxGeometry(0.5, 1.4, 0.5), std("#14161b", 0.5), 0, 4.5, 0));
        (["red", "yellow", "green"] as const).forEach((k, i) => {
          for (const face of [-1, 1]) g.add(mesh(lampGeo, lamp[k], face * 0.27, 4.95 - i * 0.45, 0));
        });
        g.position.set(x, 0, z);
        scene.add(g);
      }

  // benches and bins along the boulevard
  const wood = std("#7a5236", 0.8);
  const binMat = std("#3a4a3f", 0.6);
  for (let z = CITY.z1 - 9; z > -40; z -= 11) {
    for (const side of [-1, 1]) {
      const x = side * 11.2;
      if (onCross(z, 3) || nearPoster(side * 9, z)) continue;
      const bench = new THREE.Group();
      bench.add(mesh(new THREE.BoxGeometry(2, 0.08, 0.5), wood, 0, 0.5, 0));
      bench.add(mesh(new THREE.BoxGeometry(2, 0.45, 0.06), wood, 0, 0.85, 0.24));
      for (const lx of [-0.85, 0.85]) bench.add(mesh(new THREE.BoxGeometry(0.06, 0.5, 0.46), metal, lx, 0.25, 0));
      bench.position.set(x, 0, z);
      bench.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
      scene.add(bench);
      solids.push({ x0: x - 0.35, x1: x + 0.35, z0: z - 1, z1: z + 1, h: 1 });
      if (r() < 0.5) {
        const bz = z + 1.7;
        scene.add(mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.9, 12), binMat, x, 0.45, bz));
        solids.push({ x0: x - 0.3, x1: x + 0.3, z0: bz - 0.3, z1: bz + 0.3, h: 1 });
      }
    }
  }

  // fire hydrants on the corners
  const hydrant = std("#c0262d", 0.5);
  for (const c of CROSS_Z)
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const x = sx * (BOULEVARD + 3.2);
        const z = c + sz * (ROAD + 1.2);
        const g = new THREE.Group();
        g.add(mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.7, 10), hydrant, 0, 0.35, 0));
        g.add(mesh(new THREE.SphereGeometry(0.18, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), hydrant, 0, 0.7, 0));
        g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.45, 6), hydrant, 0, 0.45, 0)).rotation.z = Math.PI / 2;
        g.position.set(x, 0, z);
        scene.add(g);
      }

  // a bus stop on the first cross street
  const stop = new THREE.Group();
  const glassMat = std("#9fc4e8", 0.1, { transparent: true, opacity: 0.25, metalness: 0.4 });
  stop.add(mesh(new THREE.BoxGeometry(5, 2.6, 0.06), glassMat, 0, 1.4, 0.7));
  stop.add(mesh(new THREE.BoxGeometry(5.4, 0.12, 1.8), metal, 0, 2.75, 0.1));
  for (const x of [-2.5, 2.5]) stop.add(mesh(new THREE.BoxGeometry(0.1, 2.7, 0.1), metal, x, 1.35, 0.7));
  stop.add(mesh(new THREE.BoxGeometry(3.2, 0.08, 0.45), wood, -0.6, 0.5, 0.4));
  const ad = canvasTexture(256, 384, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 384);
    g.addColorStop(0, "#1e3a8a");
    g.addColorStop(1, "#0b1020");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 384);
    ctx.fillStyle = "#fff";
    ctx.font = `700 46px ${FONT}`;
    ctx.fillText("Kivo", 24, 120);
    ctx.font = `500 22px ${FONT}`;
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.fillText("Speak. It types.", 24, 160);
    ctx.fillText("On your Mac.", 24, 190);
  });
  const adPanel = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.8), new THREE.MeshBasicMaterial({ map: ad, toneMapped: false }));
  adPanel.position.set(2, 1.4, 0.66);
  adPanel.rotation.y = Math.PI;
  stop.add(adPanel);
  const busSign = canvasTexture(128, 128, (ctx) => {
    ctx.fillStyle = "#1d4ed8";
    ctx.beginPath();
    ctx.arc(64, 64, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = `800 44px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("BUS", 64, 66);
  });
  stop.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.2, 6), metal, 3.2, 1.6, -0.3));
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.4, 24), new THREE.MeshBasicMaterial({ map: busSign, side: THREE.DoubleSide }));
  disc.position.set(3.2, 3.2, -0.3);
  stop.add(disc);
  stop.position.set(32, 0, CROSS_Z[0] + ROAD + 1.4);
  stop.rotation.y = Math.PI;
  scene.add(shadow(stop));
  solids.push({ x0: 29.3, x1: 34.7, z0: CROSS_Z[0] + ROAD + 0.4, z1: CROSS_Z[0] + ROAD + 1.0, h: 3 });

  // a fountain in the plaza
  const stone = std("#8b8f99", 0.7);
  scene.add(mesh(new THREE.CylinderGeometry(FOUNTAIN.r, FOUNTAIN.r + 0.2, 0.7, 40), stone, FOUNTAIN.x, 0.35, FOUNTAIN.z));
  const pool = new THREE.Mesh(new THREE.CircleGeometry(FOUNTAIN.r - 0.35, 40), std("#1d4f7a", 0.1, { metalness: 0.4 }));
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(FOUNTAIN.x, 0.6, FOUNTAIN.z);
  scene.add(pool);
  scene.add(mesh(new THREE.CylinderGeometry(0.5, 0.8, 2.4, 16), stone, FOUNTAIN.x, 1.2, FOUNTAIN.z));
  scene.add(mesh(new THREE.CylinderGeometry(1.6, 0.4, 0.3, 24), stone, FOUNTAIN.x, 2.45, FOUNTAIN.z));
  solids.push({ x0: FOUNTAIN.x - FOUNTAIN.r, x1: FOUNTAIN.x + FOUNTAIN.r, z0: FOUNTAIN.z - FOUNTAIN.r, z1: FOUNTAIN.z + FOUNTAIN.r, h: 1 });
  const dropCount = lowPower ? 220 : 520;
  const sprayGeo = new THREE.BufferGeometry();
  const spray = new Float32Array(dropCount * 3);
  const sprayVel = new Float32Array(dropCount * 3);
  const resetDrop = (i: number) => {
    const a = r() * Math.PI * 2;
    const s = 1.2 + r() * 0.8;
    spray.set([FOUNTAIN.x, 2.7, FOUNTAIN.z], i * 3);
    sprayVel.set([Math.cos(a) * s, 3 + r() * 1.5, Math.sin(a) * s], i * 3);
  };
  for (let i = 0; i < dropCount; i++) {
    resetDrop(i);
    // spread them through their arc so the jet starts full
    const steps = r() * 1.2;
    for (let k = 0; k < 3; k++) spray[i * 3 + k] += sprayVel[i * 3 + k] * steps;
    spray[i * 3 + 1] -= 4.9 * steps * steps;
  }
  sprayGeo.setAttribute("position", new THREE.BufferAttribute(spray, 3));
  const sprayPoints = new THREE.Points(sprayGeo, new THREE.PointsMaterial({ color: "#cfe6ff", size: 0.09, transparent: true, opacity: 0.8, depthWrite: false }));
  scene.add(sprayPoints);
  const fountainGlow = new THREE.Mesh(
    new THREE.CircleGeometry(FOUNTAIN.r - 0.4, 40),
    new THREE.MeshBasicMaterial({ map: glow, color: "#6fb4ff", transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  fountainGlow.rotation.x = -Math.PI / 2;
  fountainGlow.position.set(FOUNTAIN.x, 0.62, FOUNTAIN.z);
  scene.add(fountainGlow);

  // a food truck on the promenade
  const truck = new THREE.Group();
  truck.add(mesh(new THREE.BoxGeometry(5.6, 2.5, 2.4), std("#f2efe6", 0.4, { metalness: 0.2 }), 0, 1.75, 0));
  truck.add(mesh(new THREE.BoxGeometry(1.6, 1.6, 2.3), std("#1c7c74", 0.4, { metalness: 0.3 }), 3.5, 1.3, 0));
  for (const x of [-1.8, 1.8, 3.6]) for (const z of [-1.15, 1.15]) {
    const wheel = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 14), std("#151515", 0.8), x, 0.42, z);
    wheel.rotation.x = Math.PI / 2;
    truck.add(wheel);
  }
  const hatch = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.1), new THREE.MeshBasicMaterial({ color: "#ffcf8a", toneMapped: false }));
  hatch.position.set(-0.6, 2.05, -1.21);
  hatch.rotation.y = Math.PI;
  truck.add(hatch);
  const flap = mesh(new THREE.BoxGeometry(3.4, 0.05, 1), std("#1c7c74", 0.5), -0.6, 2.75, -1.6);
  flap.rotation.x = 0.35;
  truck.add(flap);
  const truckSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 0.8),
    new THREE.MeshBasicMaterial({ map: signTexture("TACOS · OPEN LATE", "#ffcf4a", `800 54px ${FONT}`, 640, 140), transparent: true, toneMapped: false }),
  );
  truckSign.position.set(-0.6, 3.35, -1.1);
  truckSign.rotation.y = Math.PI;
  truck.add(truckSign);
  const tx = 24;
  const tz = (PROMENADE.z0 + PROMENADE.z1) / 2 + 0.5;
  truck.position.set(tx, 0, tz);
  scene.add(shadow(truck));
  solids.push({ x0: tx - 2.9, x1: tx + 4.4, z0: tz - 1.3, z1: tz + 1.3, h: 3 });

  // parked cars along the side roads
  const parked = ["#7d8590", "#a33a2a", "#e6e2d8", "#20242c", "#3a6b8f"];
  for (const sx of SIDE_X)
    for (let i = 0; i < 3; i++) {
      const z = 70 - i * 9 - (sx > 0 ? 4 : 0);
      const x = sx + 4.6;
      const car = new THREE.Group();
      car.add(mesh(new THREE.BoxGeometry(1.9, 0.62, 4.2), std(parked[(i + Math.abs(sx)) % parked.length], 0.35, { metalness: 0.6 }), 0, 0.55, 0));
      car.add(mesh(new THREE.BoxGeometry(1.66, 0.55, 2.2), std("#0d1018", 0.15, { metalness: 0.8 }), 0, 1.12, -0.2));
      car.position.set(x, 0, z);
      scene.add(car);
      solids.push({ x0: x - 1, x1: x + 1, z0: z - 2.2, z1: z + 2.2, h: 1.5 });
    }

  let last = "";
  return {
    solids,
    update(t, dt) {
      const state = trafficLight(t);
      if (state !== last) {
        last = state;
        for (const k of ["red", "yellow", "green"] as const) lamp[k].color.copy(k === state ? bright[k] : dim[k]);
      }
      const p = sprayGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < dropCount; i++) {
        sprayVel[i * 3 + 1] -= 9.8 * dt;
        for (let k = 0; k < 3; k++) spray[i * 3 + k] += sprayVel[i * 3 + k] * dt;
        if (spray[i * 3 + 1] < 0.6) resetDrop(i);
      }
      p.needsUpdate = true;
    },
  };
}

/* ---------- music zone ---------- */

export function buildMusic({ scene, glow, person }: PropsContext): Props & { setEnergy: (playing: boolean) => void } {
  const solids: Box[] = [];
  const { x: mx, z: mz, r: R } = MUSIC;
  const metal = std("#1c1e24", 0.4, { metalness: 0.7 });
  let energy = 0.35;
  let target = 0.35;

  // LED dance floor
  const floorTex = canvasTexture(256, 256, (ctx) => {
    ctx.fillStyle = "#050507";
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = `hsl(${(x * 23 + y * 31) % 360} 90% ${(x + y) % 3 === 0 ? 60 : 38}%)`;
        ctx.fillRect(x * 16 + 1, y * 16 + 1, 14, 14);
      }
  });
  const floorMat = new THREE.MeshBasicMaterial({ map: floorTex, transparent: true, opacity: 0.55, toneMapped: false });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(R, 64), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(mx, 0.06, mz);
  scene.add(floor);
  const rim = new THREE.Mesh(new THREE.RingGeometry(R, R + 0.25, 96), new THREE.MeshBasicMaterial({ color: "#1ed760", toneMapped: false }));
  rim.rotation.x = -Math.PI / 2;
  rim.position.set(mx, 0.07, mz);
  scene.add(rim);

  // stage at the back (toward the sea), facing the promenade
  const sz = mz + R - 1;
  scene.add(shadow(mesh(new THREE.BoxGeometry(14, 0.9, 5), std("#111216", 0.6), mx, 0.45, sz + 1.5)));
  solids.push({ x0: mx - 7, x1: mx + 7, z0: sz - 1, z1: sz + 4, h: 0.9 });
  // DJ booth with spinning decks
  scene.add(mesh(new THREE.BoxGeometry(3.6, 1.1, 1.1), metal, mx, 1.45, sz + 0.6));
  const decks: THREE.Mesh[] = [];
  for (const dx of [-0.9, 0.9]) {
    const deck = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 24), std("#0b0b0b", 0.3), mx + dx, 2.03, sz + 0.6);
    const label = mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.055, 16), new THREE.MeshBasicMaterial({ color: "#1ed760" }), 0, 0, 0);
    deck.add(label);
    scene.add(deck);
    decks.push(deck);
  }
  const dj = person({ skin: "#8d5a3b", top: "#111111", pants: "#1b1d22", shoes: "#eceef2", hair: "#0d0d0d" });
  dj.group.position.set(mx, 0.9, sz + 1.6);
  dj.group.rotation.y = Math.PI;
  scene.add(dj.group);

  // speaker stacks
  const coneMat = std("#2a2a2e", 0.5);
  const speakers: THREE.Group[] = [];
  for (const side of [-1, 1]) {
    const stack = new THREE.Group();
    stack.add(mesh(new THREE.BoxGeometry(1.8, 4, 1.4), std("#0e0e10", 0.7), 0, 2, 0));
    for (const [y, rad] of [
      [1.1, 0.6],
      [2.6, 0.45],
      [3.55, 0.22],
    ]) {
      const cone = mesh(new THREE.CircleGeometry(rad, 24), coneMat, 0, y, -0.71);
      cone.rotation.y = Math.PI;
      stack.add(cone);
    }
    stack.position.set(mx + side * 8.2, 0, sz + 0.5);
    scene.add(shadow(stack));
    speakers.push(stack);
    solids.push({ x0: mx + side * 8.2 - 0.9, x1: mx + side * 8.2 + 0.9, z0: sz - 0.2, z1: sz + 1.2, h: 4 });
  }

  // truss with an equaliser wall and sweeping spotlights
  for (const side of [-1, 1]) scene.add(mesh(new THREE.BoxGeometry(0.3, 7, 0.3), metal, mx + side * 6.5, 3.5, sz + 3.6));
  scene.add(mesh(new THREE.BoxGeometry(13.3, 0.3, 0.3), metal, mx, 7, sz + 3.6));
  const bars: THREE.Mesh[] = [];
  const barGeo = new THREE.BoxGeometry(0.5, 1, 0.2);
  barGeo.translate(0, 0.5, 0);
  for (let i = 0; i < 18; i++) {
    const bar = new THREE.Mesh(barGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color().setHSL(0.36 - i * 0.02, 0.9, 0.55), toneMapped: false }));
    bar.position.set(mx - 5.1 + i * 0.6, 1.1, sz + 3.5);
    bar.rotation.y = Math.PI;
    scene.add(bar);
    bars.push(bar);
  }
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 1.3),
    new THREE.MeshBasicMaterial({ map: signTexture("MUSIC ZONE", "#1ed760", `800 74px ${FONT}`, 640, 140), transparent: true, toneMapped: false }),
  );
  sign.position.set(mx, 7.9, sz + 3.5);
  sign.rotation.y = Math.PI;
  scene.add(sign);
  const beams: THREE.Mesh[] = [];
  const beamGeo = new THREE.ConeGeometry(1.6, 9, 24, 1, true);
  beamGeo.translate(0, -4.5, 0);
  ["#1ed760", "#ff3fa4", "#3fa9ff", "#ffd23f"].forEach((color, i) => {
    const beam = new THREE.Mesh(
      beamGeo,
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
    );
    beam.position.set(mx - 4.5 + i * 3, 6.85, sz + 3.6);
    scene.add(beam);
    beams.push(beam);
  });
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: "#1ed760", transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.scale.set(26, 12, 1);
  halo.position.set(mx, 4, sz + 2);
  scene.add(halo);

  // a crowd on the dance floor
  const dancers = [
    { skin: "#f1c7a5", top: "#ff3fa4", pants: "#262a33", shoes: "#eee", hair: "#6b4423" },
    { skin: "#8d5a3b", top: "#3fa9ff", pants: "#3d4f6e", shoes: "#222", hair: "#0d0d0d" },
    { skin: "#d9a07a", top: "#ffd23f", pants: "#1b1d22", shoes: "#eee", hair: "#3b2414" },
    { skin: "#b9794f", top: "#1ed760", pants: "#5a4a3a", shoes: "#7a5236", hair: "#16110d" },
    { skin: "#5e3b28", top: "#e0e2e8", pants: "#262a33", shoes: "#eee", hair: "#0d0d0d" },
    { skin: "#e8b48f", top: "#6a4c9c", pants: "#2e3f2e", shoes: "#222", hair: "#c9a26b" },
  ].map((look, i) => {
    const p = person(look);
    const a = (i / 6) * Math.PI * 2;
    p.group.position.set(mx + Math.cos(a) * (3 + (i % 2) * 2.5), 0, mz + Math.sin(a) * (2.5 + (i % 2) * 2) - 1);
    p.group.rotation.y = (Math.random() - 0.5) * 0.8; // facing the stage
    scene.add(p.group);
    return { p, phase: i * 0.9 };
  });

  return {
    solids,
    setEnergy(playing) {
      target = playing ? 1 : 0.35;
    },
    update(t, dt) {
      energy += (target - energy) * Math.min(1, dt * 2);
      const bpm = 2.1; // beats per second
      const beat = Math.pow(Math.abs(Math.sin(t * Math.PI * bpm)), 6);
      floorMat.opacity = 0.35 + energy * 0.35 + beat * 0.15 * energy;
      floorTex.offset.x = Math.floor(t * bpm) * (1 / 16) * (energy > 0.6 ? 1 : 0);
      for (const d of decks) d.rotation.y += dt * 3.5;
      dj.armL.rotation.x = -1.2 + Math.sin(t * 6) * 0.15;
      dj.armR.rotation.x = -1.4 + Math.sin(t * 9) * 0.25 * energy;
      dj.group.position.y = 0.9 + beat * 0.05;
      for (const s of speakers) s.scale.setScalar(1 + beat * 0.03 * energy);
      bars.forEach((bar, i) => {
        const h = 0.3 + (Math.sin(t * (4 + i * 0.7)) * 0.5 + 0.5) * (Math.sin(t * 2.3 + i) * 0.5 + 0.5) * 4.2 * energy + beat * energy;
        bar.scale.y += (h - bar.scale.y) * Math.min(1, dt * 14);
      });
      beams.forEach((b, i) => {
        b.rotation.z = Math.sin(t * 0.8 + i * 1.3) * 0.55;
        b.rotation.x = -0.5 + Math.cos(t * 0.6 + i) * 0.3;
        (b.material as THREE.MeshBasicMaterial).opacity = 0.06 + energy * 0.14;
      });
      for (const { p, phase } of dancers) {
        const k = t * Math.PI * bpm + phase;
        p.group.position.y = Math.abs(Math.sin(k)) * 0.18 * energy;
        p.armL.rotation.x = -Math.PI * (0.55 + 0.35 * Math.sin(k) * energy);
        p.armR.rotation.x = -Math.PI * (0.55 - 0.35 * Math.sin(k) * energy);
        p.armL.rotation.z = -0.3;
        p.armR.rotation.z = 0.3;
        p.legL.rotation.x = Math.sin(k) * 0.3 * energy;
        p.legR.rotation.x = -Math.sin(k) * 0.3 * energy;
        p.group.rotation.y += Math.sin(t * 0.5 + phase) * dt * 0.4;
      }
    },
  };
}
