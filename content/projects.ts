export type Project = {
  slug: "finlio" | "kivo" | "clipy" | "tidy" | "jobs" | "peteros" | "quarix";
  name: string;
  /** the short line in the list row */
  tagline: string;
  year: string;
  description: string;
  why: string;
  status?: string;
  /** what it's built with; "Planned" when it isn't built yet */
  stack: { label: string; items: string[] };
  links: { kind: "github" | "website"; href: string }[];
};

// stacks come from each project's repo; PeterOS lists its proposed stack
export const projects: Project[] = [
  {
    slug: "finlio",
    name: "Finlio",
    tagline: "Know why your money moved.",
    year: "2026",
    description: "A personal finance teammate. One view of your money, and a plain-English brief before the market opens.",
    why: "I kept opening five apps to answer one question: what do I actually have? The numbers were never missing. They were just never in the same room. I wanted something that tells me why the things I already own might move today.",
    status: "Early access",
    stack: { label: "Stack", items: ["Next.js", "TypeScript", "Tailwind", "Gemini", "React Native", "Expo"] },
    links: [{ kind: "website", href: "https://www.finlio.app" }],
  },
  {
    slug: "kivo",
    name: "Kivo",
    tagline: "Turns voice into clean text.",
    year: "2026",
    description: "On-device dictation for macOS. Hold a key, speak, and clean punctuated text appears at your cursor, in any app.",
    why: "I speak at about 150 words a minute and type at 50. Dictation should have replaced the keyboard years ago, but the output needs editing and the accurate options stream your microphone to a server. I wanted clean text at my cursor, without my voice leaving my Mac.",
    stack: { label: "Stack", items: ["Rust", "Tauri", "React", "TypeScript"] },
    links: [{ kind: "website", href: "https://www.trykivo.space/" }],
  },
  {
    slug: "clipy",
    name: "Clipy",
    tagline: "Your clipboard, sorted.",
    year: "2026",
    description: "A native macOS clipboard manager. Text, images and links in their own tabs, and smart actions that work offline.",
    why: "My clipboard history was one long list where a screenshot, a repo link and a note all looked the same. I wanted to find things by what they are, and to stop fixing the same links and JSON by hand.",
    status: "v0.3",
    stack: { label: "Stack", items: ["Swift", "SwiftUI", "Rust"] },
    links: [
      { kind: "github", href: "https://github.com/Gokulakrishnxn/Clipy" },
      { kind: "website", href: "/projects/clipy" },
    ],
  },
  {
    slug: "tidy",
    name: "Tidy",
    tagline: "A cleaner Mac, safely.",
    year: "2026",
    description: "A free, open-source Mac cleaner and system monitor. Finds junk, large files, duplicates and app leftovers, and moves them to the Trash only after you review them.",
    why: "Cleaner apps either cost a subscription or ask you to trust a black box with your files. I wanted one I could read: native, free, open source, and careful enough that nothing leaves my Mac's Trash until I've looked at it.",
    status: "v0.1",
    stack: { label: "Stack", items: ["Swift", "SwiftUI", "Swift Charts", "CryptoKit"] },
    // the GitHub link lives on the landing page, so Tidy sits under Products on the home page
    links: [{ kind: "website", href: "/projects/tidy" }],
  },
  {
    slug: "jobs",
    name: "Jobs",
    tagline: "India's job market, at a glance.",
    year: "2026",
    description:
      "An interactive treemap of India's labour market: 367 occupations and about 362.5M workers, coloured by pay, growth outlook, education or AI exposure. Built from NCO-2015, Census 2011 and PLFS 2023-24, and open about which layers are official and which are estimated.",
    why: "The US has one handbook that puts pay, growth and education side by side for every job. India has none. So I pulled the closest official source for each layer into one view, marked plainly where Gemini fills the gaps. Adapted from Andrej Karpathy's US Job Market Visualizer.",
    status: "Open data",
    stack: { label: "Stack", items: ["Python", "HTML", "Gemini"] },
    links: [{ kind: "github", href: "https://github.com/Gokulakrishnxn/Jobs" }],
  },
  {
    slug: "peteros",
    name: "PeterOS",
    tagline: "A quieter phone. A conversation away.",
    year: "2026",
    description: "An open-source, chat-first Android OS concept. Peter, a personal AI assistant, runs on the phone itself.",
    why: "A home screen is a grid of apps asking for your attention. I wanted a calmer phone: one conversation, AI that never leaves the device, and old hardware made useful again.",
    status: "Design stage",
    stack: { label: "Planned", items: ["Kotlin", "Jetpack Compose", "llama.cpp", "whisper.cpp"] },
    links: [
      { kind: "github", href: "https://github.com/Gokulakrishnxn/Peteros" },
      { kind: "website", href: "https://www.gokulakrishnan.dev/peteros" },
    ],
  },
  {
    slug: "quarix",
    name: "Quarix",
    tagline: "We design and build digital products.",
    year: "2023",
    description: "A small design and AI engineering studio building websites, AI agents and apps for businesses and founders.",
    why: "My first client was a café, right after school. People kept asking, so freelance work turned into a studio. 50+ clients later, it's slowly becoming a software company.",
    status: "Studio",
    stack: { label: "Builds", items: ["Websites", "AI agents", "Mobile apps", "Custom software"] },
    links: [{ kind: "website", href: "https://www.quarix.one" }],
  },
];
