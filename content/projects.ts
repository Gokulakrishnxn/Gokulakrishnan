export type Project = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  logo: string;
  banner?: string;
  year: string;
  status: string;
  role: string;
  tags: string[];
  links: { label: string; href: string }[];
  overview: string[];
  highlights: { title: string; body: string }[];
  post?: string;
};

export const projects: Project[] = [
  {
    slug: "finlio",
    name: "Finlio",
    tagline: "Know why your money moved.",
    description:
      "A personal finance teammate. One view of your money, and one plain-English message every market morning.",
    logo: "/logos/finlio.png",
    banner: "/works/finlio.png",
    year: "2026",
    status: "Early access",
    role: "Co-founder & engineer",
    tags: ["AI", "Finance", "Web"],
    links: [{ label: "finlio.app", href: "https://www.finlio.app" }],
    overview: [
      "I kept opening five apps to answer one question: what do I actually have? A bank here, a broker there, something I only remember at tax time. The numbers were never missing. They were just never in the same room.",
      "Finlio watches the stocks and mutual funds you own and sends a short, plain-language brief before the market opens, explaining why the things you already hold might move today. It is not financial advice. I'm building it with Beny, as a founder and as the person who writes the code.",
    ],
    highlights: [
      {
        title: "A brief before the bell",
        body: "One daily message in regular English. Small, useful and hard to ignore. It's the first habit the product is built around.",
      },
      {
        title: "Local by default",
        body: "Money is personal. The default is local, readable and easy to take with you. The cloud is a choice, not the price of entry.",
      },
      {
        title: "Web first",
        body: "A full picture of money fits on a desk. Phones come once the thing on the desk is already good.",
      },
    ],
    post: "finlio",
  },
  {
    slug: "kivo",
    name: "Kivo",
    tagline: "Turns voice into clean text.",
    description:
      "On-device dictation for macOS. Hold a key, speak, and clean punctuated text appears at your cursor, in any app.",
    logo: "/logos/kivo.svg",
    banner: "/works/kivo.svg",
    year: "2026",
    status: "Open source · Milestone 0",
    role: "Creator",
    tags: ["Rust", "Tauri", "On-device", "Open source"],
    links: [
      { label: "GitHub", href: "https://github.com/Gokulakrishnxn/Kivo" },
      { label: "Website", href: "https://gokulakrishnxn.github.io/Kivo/" },
    ],
    overview: [
      "People speak at about 150 words per minute and type at 40 to 60. Dictation should have replaced the keyboard years ago. It hasn't, because the output needs editing, it doesn't live where you work, and the accurate options stream your microphone to a server.",
      "Kivo fixes all three. Hold your key, speak, release, and in under 300 ms clean text lands at your cursor in the app you were already using. Fillers are gone, stutters collapsed and self-corrections resolved. Audio never leaves the machine. No account, no subscription, MIT licensed.",
    ],
    highlights: [
      {
        title: "Clean is the whole product",
        body: "“Push the release to Friday — no wait, Thursday” becomes “Push the release to Thursday.” No editing pass.",
      },
      {
        title: "Entirely on-device",
        body: "On-device speech models are now fast and accurate enough that the cloud is no longer the price of quality.",
      },
      {
        title: "Works in every app",
        body: "A system-wide shortcut instead of a web page you copy out of. macOS today, Windows planned.",
      },
    ],
  },
  {
    slug: "quarix",
    name: "Quarix",
    tagline: "We design and build digital products.",
    description:
      "A design and AI engineering studio building websites, AI agents and custom software for businesses and founders.",
    logo: "/logos/quarix.png",
    banner: "/works/quarix.png",
    year: "2025",
    status: "Studio",
    role: "Founder",
    tags: ["Agency", "Design", "AI"],
    links: [{ label: "quarix.one", href: "https://www.quarix.one" }],
    overview: [
      "Quarix started as freelance work. My first client was a café, and the list has slowly grown to 50+ businesses and founders.",
      "Today it's a small design and AI engineering studio. We build websites, AI chatbots and agents, mobile apps and custom software, and it's slowly turning into a software company.",
    ],
    highlights: [
      {
        title: "Brief before build",
        body: "Every project starts from product, content and design notes, so nothing is generic and nothing is made up.",
      },
      {
        title: "Design and engineering in one room",
        body: "The same people who design the interface ship it, so the details survive.",
      },
      {
        title: "AI where it earns its place",
        body: "Agents and chatbots that answer from real business data, not demos.",
      },
    ],
    post: "design-websites-ai",
  },
];

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}
