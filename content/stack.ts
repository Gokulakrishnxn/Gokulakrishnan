import {
  siNextdotjs,
  siPostgresql,
  siPython,
  siReact,
  siRust,
  siSwift,
  siTailwindcss,
  siTypescript,
  type SimpleIcon,
} from "simple-icons";

// color: null renders in the text color, for marks that are black by brand
export const stack: { name: string; icon: SimpleIcon; color: string | null }[] = [
  { name: "Rust", icon: siRust, color: null },
  { name: "Python", icon: siPython, color: `#${siPython.hex}` },
  { name: "TypeScript", icon: siTypescript, color: `#${siTypescript.hex}` },
  { name: "React", icon: siReact, color: `#${siReact.hex}` },
  { name: "Next.js", icon: siNextdotjs, color: null },
  { name: "React Native", icon: siReact, color: `#${siReact.hex}` },
  { name: "Swift", icon: siSwift, color: `#${siSwift.hex}` },
  { name: "SwiftUI", icon: siSwift, color: "#0A84FF" },
  { name: "Tailwind", icon: siTailwindcss, color: `#${siTailwindcss.hex}` },
  { name: "Postgres", icon: siPostgresql, color: `#${siPostgresql.hex}` },
];
