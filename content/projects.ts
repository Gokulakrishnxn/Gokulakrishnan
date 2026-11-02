export type Project = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  banner?: string;
  year: string;
  status: string;
  role: string;
  tags: string[];
  links: { kind: "github" | "website"; href: string }[];
  overview: string[];
  post?: string;
};

export const projects: Project[] = [
  {
    slug: "finlio",
    name: "Finlio",
    tagline: "Know why your money moved.",
    description:
      "A personal finance teammate. One view of your money, and one plain-English message every market morning.",
    banner: "/works/finlio.png",
    year: "2026",
    status: "Early access",
    role: "Founder & engineer",
    tags: ["AI", "Finance", "Web"],
    links: [{ kind: "website", href: "https://www.finlio.app" }],
    overview: [
      "I kept opening five apps to answer one question: what do I actually have? A bank here, a broker there, something I only remember at tax time. The numbers were never missing. They were just never in the same room.",
      "Finlio watches the stocks and mutual funds you own and sends a short, plain-language brief before the market opens, explaining why the things you already hold might move today. It is not financial advice. I'm building it as the founder and as the person who writes the code.",
    ],
    post: "finlio",
  },
  {
    slug: "kivo",
    name: "Kivo",
    tagline: "Turns voice into clean text.",
    description:
      "On-device dictation for macOS. Hold a key, speak, and clean punctuated text appears at your cursor, in any app.",
    banner: "/works/kivo.svg",
    year: "2026",
    status: "Open source · Milestone 0",
    role: "Creator",
    tags: ["Rust", "Tauri", "On-device", "Open source"],
    links: [
      { kind: "github", href: "https://github.com/Gokulakrishnxn/Kivo" },
      { kind: "website", href: "https://gokulakrishnxn.github.io/Kivo/" },
    ],
    overview: [
      "People speak at about 150 words per minute and type at 40 to 60. Dictation should have replaced the keyboard years ago. It hasn't, because the output needs editing, it doesn't live where you work, and the accurate options stream your microphone to a server.",
      "Kivo fixes all three. Hold your key, speak, release, and in under 300 ms clean text lands at your cursor in the app you were already using. Fillers are gone, stutters collapsed and self-corrections resolved. Audio never leaves the machine. No account, no subscription, MIT licensed.",
    ],
  },
  {
    slug: "peteros",
    name: "PeterOS",
    tagline: "A quieter phone. A conversation away.",
    description:
      "An open-source, chat-first Android OS concept with Peter, a personal AI assistant that runs on your phone.",
    banner: "/works/peteros.png",
    year: "2026",
    status: "Open source · Design stage",
    role: "Creator",
    tags: ["Android", "On-device AI", "Privacy", "Open source"],
    links: [
      { kind: "github", href: "https://github.com/Gokulakrishnxn/Peteros" },
      { kind: "website", href: "https://gokulakrishnan.dev/peteros" },
    ],
    overview: [
      "A phone home screen is a grid of apps asking for your attention. PeterOS asks a simpler question: what if it was just a conversation? Type a request, speak to Peter, or use a short /command, and Peter opens apps, calls, drafts messages and sets alarms.",
      "The AI stays on the phone. Wake word, speech, one small language model and voice all run locally, with no cloud fallback. Messages wait for your confirmation, the microphone is always visible, and the interface stays calm and monochrome. It's in the planning and design stage, Apache 2.0, and open to contributors.",
    ],
  },
  {
    slug: "quarix",
    name: "Quarix",
    tagline: "We design and build digital products.",
    description:
      "A design and AI engineering studio building websites, AI agents and custom software for businesses and founders.",
    banner: "/works/quarix.png",
    year: "2025",
    status: "Studio",
    role: "Founder",
    tags: ["Agency", "Design", "AI"],
    links: [{ kind: "website", href: "https://www.quarix.one" }],
    overview: [
      "Quarix started as freelance work. My first client was a café, and the list has slowly grown to 50+ businesses and founders.",
      "Today it's a small design and AI engineering studio. We build websites, AI chatbots and agents, mobile apps and custom software, and it's slowly turning into a software company.",
    ],
    post: "design-websites-ai",
  },
];

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}
