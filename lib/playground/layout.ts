import * as THREE from "three";

// Where everything in the playground city sits, shared by the engine and the props.

export type Box = { x0: number; x1: number; z0: number; z1: number; h: number };

export const BOULEVARD = 16; // half width of the pedestrian boulevard
export const CROSS_Z = [40, 0, -40]; // streets with traffic crossing the boulevard
export const SIDE_X = [-60, 60, -110, 110];
export const ROAD = 6; // half width of a road
export const PLAZA = { x0: -34, x1: 34, z0: -104, z1: -46 };
export const COAST_Z = 114; // the coast road between the city and the beach
export const CITY = { x0: -132, x1: 132, z0: -134, z1: COAST_Z - ROAD };
export const PROMENADE = { z0: COAST_Z + ROAD, z1: COAST_Z + ROAD + 7 };
export const SHORE_Z = 160; // where the sand meets the sea
export const WADE_Z = 166; // how far you can walk into the water
export const PIER = { x0: 34, x1: 42, z0: 150, z1: 214, y: 0.5 };
export const CAFE = { x0: -50, x1: -19, z0: 84, z1: 108 }; // the café lot
export const FOUNTAIN = { x: 0, z: -72, r: 6 };
export const MUSIC = { x: 80, z: PROMENADE.z1 + 17, r: 9 }; // the music zone on the beach
export const FONT = "-apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', system-ui, sans-serif";
export const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";

// poster spots: [x, z, facing] (facing = rotation.y, the poster's front is +z)
export const SPOTS: [number, number, number][] = [
  [-9, 64, Math.PI / 2],
  [9, 64, -Math.PI / 2],
  [-9, 20, Math.PI / 2],
  [9, 20, -Math.PI / 2],
  [-9, -20, Math.PI / 2],
  [9, -20, -Math.PI / 2],
  [-26, -62, Math.PI / 2],
  [26, -62, -Math.PI / 2],
  [-26, -82, Math.PI / 2],
  [26, -82, -Math.PI / 2],
];

export const onPier = (x: number, z: number) => x > PIER.x0 + 0.4 && x < PIER.x1 - 0.4 && z > PIER.z0 && z < PIER.z1;
export const groundAt = (x: number, z: number) => (onPier(x, z) ? PIER.y : 0);

// Traffic lights on the boulevard crossings share one cycle
const CYCLE = 16;
export function trafficLight(t: number): "green" | "yellow" | "red" {
  const p = t % CYCLE;
  return p < 9 ? "green" : p < 11 ? "yellow" : "red";
}

export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function canvasTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
