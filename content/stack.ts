import {
  siClaude,
  siCloudflare,
  siGooglegemini,
  siNextdotjs,
  siPostgresql,
  siPython,
  siReact,
  siRust,
  siSwift,
  siTailwindcss,
  siTypescript,
  siVercel,
} from "simple-icons";

export type StackItem = {
  name: string;
  /** a 24×24 SVG path */
  path: string;
  /** null renders in the text color, for marks that are black by brand */
  color: string | null;
  /** draw the path as a line icon instead of a filled mark */
  outline?: boolean;
};

// Lucide's globe; Simple Icons has no Name.com mark
const GLOBE = "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20";

export const stack: StackItem[] = [
  { name: "Rust", path: siRust.path, color: null },
  { name: "Python", path: siPython.path, color: `#${siPython.hex}` },
  { name: "TypeScript", path: siTypescript.path, color: `#${siTypescript.hex}` },
  { name: "React", path: siReact.path, color: `#${siReact.hex}` },
  { name: "Next.js", path: siNextdotjs.path, color: null },
  { name: "React Native", path: siReact.path, color: `#${siReact.hex}` },
  { name: "Swift", path: siSwift.path, color: `#${siSwift.hex}` },
  { name: "SwiftUI", path: siSwift.path, color: "#0A84FF" },
  { name: "Tailwind", path: siTailwindcss.path, color: `#${siTailwindcss.hex}` },
  { name: "Postgres", path: siPostgresql.path, color: `#${siPostgresql.hex}` },
  { name: "Claude", path: siClaude.path, color: `#${siClaude.hex}` },
  { name: "Gemini", path: siGooglegemini.path, color: `#${siGooglegemini.hex}` },
  { name: "Vercel", path: siVercel.path, color: null },
  { name: "Cloudflare", path: siCloudflare.path, color: `#${siCloudflare.hex}` },
  { name: "Name.com", path: GLOBE, color: null, outline: true },
];
