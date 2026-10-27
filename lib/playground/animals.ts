import * as THREE from "three";

// Dogs and cats for the playground city: smooth low-poly bodies, a trot cycle,
// a wagging or swishing tail, and a sit pose.

export type Pet = {
  kind: "dog" | "cat";
  group: THREE.Group;
  root: THREE.Group;
  legs: THREE.Group[]; // front left, front right, back left, back right
  tail: THREE.Group;
  head: THREE.Group;
  stride: number;
  sit: number;
};

type Coat = { fur: string; accent?: string };

const std = (color: string, roughness = 0.85) => new THREE.MeshStandardMaterial({ color, roughness });

function capsule(radius: number, length: number, mat: THREE.Material) {
  return new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 4, 12), mat);
}

function makePet(kind: "dog" | "cat", coat: Coat, size = 1): Pet {
  const dog = kind === "dog";
  const fur = std(coat.fur);
  const accent = std(coat.accent ?? coat.fur);
  const dark = std("#141414", 0.4);

  const group = new THREE.Group();
  const root = new THREE.Group();
  group.add(root);

  const len = dog ? 0.62 : 0.4;
  const thick = dog ? 0.17 : 0.11;
  const legLen = dog ? 0.34 : 0.2;
  const hip = legLen + thick * 0.9;

  const body = capsule(thick, len, fur);
  body.rotation.x = Math.PI / 2;
  body.position.y = hip;
  root.add(body);
  const belly = capsule(thick * 0.8, len * 0.7, accent);
  belly.rotation.x = Math.PI / 2;
  belly.position.set(0, hip - thick * 0.25, 0.02);
  root.add(belly);

  // head, at the front (+z)
  const head = new THREE.Group();
  head.position.set(0, hip + thick * (dog ? 1.2 : 1.1), len / 2 + thick * 0.7);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(dog ? 0.16 : 0.12, 16, 12), fur);
  head.add(skull);
  if (dog) {
    const snout = capsule(0.07, 0.1, accent);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, -0.04, 0.15);
    head.add(snout);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), dark);
    nose.position.set(0, -0.02, 0.26);
    head.add(nose);
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), accent);
      ear.scale.set(0.5, 1.3, 0.9);
      ear.position.set(s * 0.13, -0.02, -0.02);
      ear.rotation.z = s * 0.3;
      head.add(ear);
    }
  } else {
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.1, 4), fur);
      ear.position.set(s * 0.07, 0.12, -0.01);
      ear.rotation.z = -s * 0.25;
      head.add(ear);
    }
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 4), std("#d98a96", 0.5));
    nose.position.set(0, -0.01, 0.12);
    head.add(nose);
  }
  // cats' eyes catch the light at night
  const eyeMat = dog ? dark : new THREE.MeshBasicMaterial({ color: "#b8ff6b" });
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(dog ? 0.025 : 0.022, 8, 6), eyeMat);
    eye.position.set(s * (dog ? 0.07 : 0.05), dog ? 0.04 : 0.02, dog ? 0.13 : 0.1);
    head.add(eye);
  }
  root.add(head);

  // legs pivot at the hip and shoulder
  const legs: THREE.Group[] = [];
  for (const [x, z] of [
    [-1, 1],
    [1, 1],
    [-1, -1],
    [1, -1],
  ]) {
    const pivot = new THREE.Group();
    pivot.position.set(x * thick * 0.6, hip, z * len * 0.45);
    const leg = capsule(dog ? 0.05 : 0.032, legLen - 0.05, z > 0 ? accent : fur);
    leg.position.y = -legLen / 2;
    pivot.add(leg);
    root.add(pivot);
    legs.push(pivot);
  }

  // tail at the back (-z)
  const tail = new THREE.Group();
  tail.position.set(0, hip + thick * 0.4, -len / 2 - thick * 0.6);
  const tailLen = dog ? 0.28 : 0.38;
  const t = capsule(dog ? 0.04 : 0.03, tailLen, fur);
  t.position.y = tailLen / 2;
  tail.add(t);
  tail.rotation.x = dog ? -0.7 : -0.25;
  root.add(tail);

  group.traverse((o) => {
    if (o instanceof THREE.Mesh) o.castShadow = true;
  });
  group.scale.setScalar(size);
  return { kind, group, root, legs, tail, head, stride: Math.random() * 10, sit: 0 };
}

export const makeDog = (coat: Coat, size?: number) => makePet("dog", coat, size);
export const makeCat = (coat: Coat, size?: number) => makePet("cat", coat, size);

export const DOG_COATS: Coat[] = [
  { fur: "#c8873e", accent: "#f1e2c6" }, // golden
  { fur: "#2a2522", accent: "#c79a6b" }, // black and tan
  { fur: "#f2efe8" }, // white
  { fur: "#8a5a35", accent: "#e9dcc6" }, // brown
  { fur: "#6e7178", accent: "#e8e8e8" }, // husky grey
];
export const CAT_COATS: Coat[] = [
  { fur: "#e08a3c", accent: "#f6e2c2" }, // ginger
  { fur: "#1b1b1d" }, // black
  { fur: "#9a9da3", accent: "#e9e9e9" }, // grey
  { fur: "#f3efe6", accent: "#d9b48a" }, // cream
];

// speed in units per second; 0 stands still. sit eases toward 1 for a sit pose.
export function animatePet(p: Pet, speed: number, dt: number, t: number, sit = false, excited = false) {
  p.sit += ((sit ? 1 : 0) - p.sit) * Math.min(1, dt * 5);
  const moving = speed > 0.05 && p.sit < 0.2;
  p.stride += dt * speed * (p.kind === "dog" ? 9 : 12);
  const swing = moving ? Math.sin(p.stride) * 0.6 : 0;
  const ease = Math.min(1, dt * 12);
  // trot: diagonal pairs move together
  const targets = [swing, -swing, -swing, swing];
  p.legs.forEach((leg, i) => {
    const sitFold = i >= 2 ? p.sit * 1.3 : -p.sit * 0.5;
    leg.rotation.x += (targets[i] + sitFold - leg.rotation.x) * ease;
  });
  p.root.rotation.x = -p.sit * 0.45;
  p.root.position.y = -p.sit * 0.08 + (moving ? Math.abs(Math.sin(p.stride)) * 0.02 : 0);
  if (p.kind === "dog") p.tail.rotation.z = Math.sin(t * (excited ? 22 : moving ? 10 : 4)) * (excited ? 0.7 : 0.35);
  else p.tail.rotation.z = Math.sin(t * 1.6) * 0.35;
  p.head.rotation.y = moving ? 0 : Math.sin(t * 0.7 + p.stride) * 0.35;
}
