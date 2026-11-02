import {
  siClaude,
  siCloudflare,
  siExpo,
  siGooglegemini,
  siJetpackcompose,
  siKotlin,
  siNextdotjs,
  siPostgresql,
  siPython,
  siReact,
  siRust,
  siSwift,
  siTailwindcss,
  siTauri,
  siTypescript,
  siVercel,
} from "simple-icons";

export type BrandIcon = {
  /** a 24×24 SVG path */
  path: string;
  /** null renders in the text color, for marks that are black by brand */
  color: string | null;
  /** draw the path as a line icon instead of a filled mark */
  outline?: boolean;
};

const brand = (icon: { path: string; hex: string }): BrandIcon => ({ path: icon.path, color: `#${icon.hex}` });
const mono = (icon: { path: string }): BrandIcon => ({ path: icon.path, color: null });

// Lucide's globe; Simple Icons has no Name.com mark
const GLOBE = "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20";

// every logo the site shows for a tool, by name; the home stack and project stacks share it
export const brandIcons: Record<string, BrandIcon> = {
  Rust: mono(siRust),
  Python: brand(siPython),
  TypeScript: brand(siTypescript),
  React: brand(siReact),
  "Next.js": mono(siNextdotjs),
  "React Native": brand(siReact),
  Swift: brand(siSwift),
  SwiftUI: { path: siSwift.path, color: "#0A84FF" },
  Tailwind: brand(siTailwindcss),
  Postgres: brand(siPostgresql),
  Claude: brand(siClaude),
  Gemini: brand(siGooglegemini),
  Vercel: mono(siVercel),
  Cloudflare: brand(siCloudflare),
  "Name.com": { path: GLOBE, color: null, outline: true },
  Expo: mono(siExpo),
  Tauri: brand(siTauri),
  Kotlin: brand(siKotlin),
  "Jetpack Compose": brand(siJetpackcompose),
};

// "Tech stack and tools that I love" on the home page, in order
export const stack = [
  "Rust",
  "Python",
  "TypeScript",
  "React",
  "Next.js",
  "React Native",
  "Swift",
  "SwiftUI",
  "Tailwind",
  "Postgres",
  "Claude",
  "Gemini",
  "Vercel",
  "Cloudflare",
  "Name.com",
];
