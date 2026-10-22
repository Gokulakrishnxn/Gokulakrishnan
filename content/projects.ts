export type Project = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  href: string;
  tags: string[];
  year: string;
};

export const projects: Project[] = [
  {
    slug: "finlio",
    name: "Finlio",
    tagline: "A personal finance teammate.",
    description:
      "Watches the stocks and mutual funds you own and sends a short, plain-language brief before the market opens. One view of your money. Not financial advice. Building it with Beny.",
    href: "https://www.finlio.app",
    tags: ["AI", "Finance", "Web"],
    year: "2026",
  },
  {
    slug: "kivo",
    name: "Kivo",
    tagline: "On-device dictation for macOS.",
    description:
      "Hold a key, speak, and clean punctuated text lands in whatever app you are in. Fillers, stutters and self-corrections are removed first. Audio never leaves the machine. No account, MIT licensed.",
    href: "https://github.com/Gokulakrishnxn/Kivo",
    tags: ["Rust", "Tauri", "On-device", "Open source"],
    year: "2026",
  },
  {
    slug: "quarix",
    name: "Quarix",
    tagline: "A design and development studio.",
    description:
      "Websites, AI chatbots and custom software for businesses and founders. Started as freelance work and is slowly becoming a software company.",
    href: "https://www.quarix.one",
    tags: ["Agency", "Design", "AI"],
    year: "2025",
  },
];
