export type Source = {
  title: string;
  /** one or two lines on what it is and why it's worth opening */
  description: string;
  href: string;
  /** groups the list; topics show in the order they first appear here */
  topic: "Inspiration" | "Components" | "Motion" | "Sound" | "Engineering";
};

// the places I learn from. Add one by appending an entry under its topic
export const sources: Source[] = [
  // Inspiration
  {
    title: "Refero",
    description: "Tens of thousands of real web and iOS screens, with search that finds a pattern fast.",
    href: "https://refero.design",
    topic: "Inspiration",
  },
  {
    title: "Mobbin",
    description: "Over 600,000 screenshots of mobile and web apps, searchable by screen and flow.",
    href: "https://mobbin.com",
    topic: "Inspiration",
  },
  {
    title: "Vibrant Design",
    description: "Curated websites, sections and UI, saved to moodboards and turned into notes an AI agent can build from.",
    href: "https://vibrant.design",
    topic: "Inspiration",
  },
  {
    title: "before.click",
    description: "The best App Store screenshot designs from real iOS apps, in one gallery.",
    href: "https://before.click",
    topic: "Inspiration",
  },
  {
    title: "benji.org",
    description: "The site I had open while designing this one. One narrow column, short first-person lines, no hero.",
    href: "https://benji.org",
    topic: "Inspiration",
  },
  {
    title: "Bear Blog",
    description: "Proof that a blog can be a plain list of posts, newest first, and nothing else.",
    href: "https://bearblog.dev",
    topic: "Inspiration",
  },

  // Components
  {
    title: "21st",
    description: "12,000+ React and Tailwind components, templates and shadcn themes from design engineers.",
    href: "https://21st.dev",
    topic: "Components",
  },
  {
    title: "shadcn/ui",
    description: "Components you copy into your project and own, instead of a library you fight.",
    href: "https://ui.shadcn.com",
    topic: "Components",
  },
  {
    title: "Arc UI",
    description: "Animated components and blocks for shadcn and Next.js, with an MCP server so an AI agent can build with them.",
    href: "https://uiarc.dev",
    topic: "Components",
  },
  {
    title: "Beautiful UI",
    description: "Copy-paste pieces for AI interfaces: chat, thinking states and human-in-the-loop approvals.",
    href: "https://beautifului.dev",
    topic: "Components",
  },
  {
    title: "23rd",
    description: "An opinionated shadcn registry of shaders, backgrounds, footers and interactive UI.",
    href: "https://23rd.dev",
    topic: "Components",
  },
  {
    title: "useLayouts",
    description: "Free animated React components built with Motion and Tailwind. Copy the code or add it with the shadcn CLI.",
    href: "https://uselayouts.com",
    topic: "Components",
  },
  {
    title: "beUI",
    description: "Animated components for React, Next.js and React Native, built with Motion, Tailwind and Reanimated.",
    href: "https://beui.dev",
    topic: "Components",
  },
  {
    title: "Rare UI",
    description: "Uncommon animated React components built with Tailwind and Motion, installed with the shadcn CLI.",
    href: "https://www.rareui.com",
    topic: "Components",
  },
  {
    title: "EasyUI",
    description: "Open-source animated components for Tailwind, with live demos and TypeScript source.",
    href: "https://easyui.site",
    topic: "Components",
  },
  {
    title: "ObsidianUI",
    description: "React and Tailwind components, blocks and landing page templates.",
    href: "https://obsidianui.dev",
    topic: "Components",
  },
  {
    title: "Bencho",
    description: "Interactive blocks grouped by gesture: slide, drag, press, swipe. Everything is live, so you tweak before you copy.",
    href: "https://bencho.dev",
    topic: "Components",
  },

  // Motion
  {
    title: "transitions.dev",
    description: "CSS transition snippets with consistent durations and easing. Where my timing tokens come from.",
    href: "https://transitions.dev",
    topic: "Motion",
  },
  {
    title: "Amicro",
    description: "170+ free micro-interactions: animated buttons, 3D cards, loaders and text effects.",
    href: "https://amicro.dev",
    topic: "Motion",
  },
  {
    title: "animos",
    description: "Motion templates for showing off a design. Drop in screens, tweak, and export MP4 or WebM in the browser.",
    href: "https://animos.app",
    topic: "Motion",
  },

  // Sound
  {
    title: "Cuelume",
    description: "Tiny interaction sounds synthesized live with Web Audio. No audio files, no dependencies.",
    href: "https://cuelume.dev",
    topic: "Sound",
  },

  // Engineering
  {
    title: "Next.js docs",
    description: "The framework this site runs on. I read the guide for each feature before I use it.",
    href: "https://nextjs.org/docs",
    topic: "Engineering",
  },
];
