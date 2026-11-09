export type Source = {
  title: string;
  /** one or two lines on what it is and why it's worth opening */
  description: string;
  href: string;
  /** the site's own icon, saved in public/knowledge so no third party is contacted */
  icon: string;
  /** a variant for dark mode, when the site ships one */
  iconDark?: string;
  /** a plain black mark that would vanish on the dark theme, so it is drawn white there */
  invertInDark?: boolean;
  /** groups the list; topics show in the order they first appear here */
  topic: "Learning" | "Inspiration" | "Components" | "Motion" | "Sound" | "Engineering";
};

// the places I learn from. Add one by appending an entry under its topic
export const sources: Source[] = [
  // Learning
  {
    title: "Claude Academy",
    description: "Anthropic's free courses on Claude Code, the Claude API, MCP and AI fluency. Finish one and you earn a certificate.",
    href: "https://academy.claude.com",
    icon: "/knowledge/claude-academy.png",
    topic: "Learning",
  },
  {
    title: "Prompt Engineering Guide",
    description: "An open guide to prompting LLMs, from zero-shot and few-shot to chain-of-thought, with examples for each technique.",
    href: "https://www.promptingguide.ai",
    icon: "/knowledge/promptingguide.png",
    iconDark: "/knowledge/promptingguide-dark.png",
    topic: "Learning",
  },
  {
    title: "AI Hero",
    description: "Matt Pocock's posts and videos on AI engineering, for developers who want to build with AI without dropping the fundamentals.",
    href: "https://www.aihero.dev",
    icon: "/knowledge/aihero.png",
    invertInDark: true,
    topic: "Learning",
  },

  // Inspiration
  {
    title: "Refero",
    description: "Tens of thousands of real web and iOS screens, with search that finds a pattern fast.",
    href: "https://refero.design",
    icon: "/knowledge/refero.png",
    topic: "Inspiration",
  },
  {
    title: "Mobbin",
    description: "Over 600,000 screenshots of mobile and web apps, searchable by screen and flow.",
    href: "https://mobbin.com",
    icon: "/knowledge/mobbin.png",
    topic: "Inspiration",
  },
  {
    title: "Vibrant Design",
    description: "Curated websites, sections and UI, saved to moodboards and turned into notes an AI agent can build from.",
    href: "https://vibrant.design",
    icon: "/knowledge/vibrant.png",
    topic: "Inspiration",
  },
  {
    title: "before.click",
    description: "The best App Store screenshot designs from real iOS apps, in one gallery.",
    href: "https://before.click",
    icon: "/knowledge/before-click.png",
    topic: "Inspiration",
  },
  {
    title: "benji.org",
    description: "The site I had open while designing this one. One narrow column, short first-person lines, no hero.",
    href: "https://benji.org",
    icon: "/knowledge/benji.png",
    invertInDark: true,
    topic: "Inspiration",
  },
  {
    title: "Bear Blog",
    description: "Proof that a blog can be a plain list of posts, newest first, and nothing else.",
    href: "https://bearblog.dev",
    icon: "/knowledge/bearblog.png",
    invertInDark: true,
    topic: "Inspiration",
  },

  // Components
  {
    title: "21st",
    description: "12,000+ React and Tailwind components, templates and shadcn themes from design engineers.",
    href: "https://21st.dev",
    icon: "/knowledge/21st.png",
    topic: "Components",
  },
  {
    title: "shadcn/ui",
    description: "Components you copy into your project and own, instead of a library you fight.",
    href: "https://ui.shadcn.com",
    icon: "/knowledge/shadcn.png",
    topic: "Components",
  },
  {
    title: "Arc UI",
    description: "Animated components and blocks for shadcn and Next.js, with an MCP server so an AI agent can build with them.",
    href: "https://uiarc.dev",
    icon: "/knowledge/arc-ui.png",
    topic: "Components",
  },
  {
    title: "Beautiful UI",
    description: "Copy-paste pieces for AI interfaces: chat, thinking states and human-in-the-loop approvals.",
    href: "https://beautifului.dev",
    icon: "/knowledge/beautiful-ui.png",
    topic: "Components",
  },
  {
    title: "23rd",
    description: "An opinionated shadcn registry of shaders, backgrounds, footers and interactive UI.",
    href: "https://23rd.dev",
    icon: "/knowledge/23rd.png",
    topic: "Components",
  },
  {
    title: "useLayouts",
    description: "Free animated React components built with Motion and Tailwind. Copy the code or add it with the shadcn CLI.",
    href: "https://uselayouts.com",
    icon: "/knowledge/uselayouts.png",
    topic: "Components",
  },
  {
    title: "beUI",
    description: "Animated components for React, Next.js and React Native, built with Motion, Tailwind and Reanimated.",
    href: "https://beui.dev",
    icon: "/knowledge/beui.png",
    topic: "Components",
  },
  {
    title: "Rare UI",
    description: "Uncommon animated React components built with Tailwind and Motion, installed with the shadcn CLI.",
    href: "https://www.rareui.com",
    icon: "/knowledge/rareui.png",
    topic: "Components",
  },
  {
    title: "EasyUI",
    description: "Open-source animated components for Tailwind, with live demos and TypeScript source.",
    href: "https://easyui.site",
    icon: "/knowledge/easyui.png",
    topic: "Components",
  },
  {
    title: "ObsidianUI",
    description: "React and Tailwind components, blocks and landing page templates.",
    href: "https://obsidianui.dev",
    icon: "/knowledge/obsidianui.png",
    topic: "Components",
  },
  {
    title: "Bencho",
    description: "Interactive blocks grouped by gesture: slide, drag, press, swipe. Everything is live, so you tweak before you copy.",
    href: "https://bencho.dev",
    icon: "/knowledge/bencho.png",
    topic: "Components",
  },

  // Motion
  {
    title: "transitions.dev",
    description: "CSS transition snippets with consistent durations and easing. Where my timing tokens come from.",
    href: "https://transitions.dev",
    icon: "/knowledge/transitions-light.png",
    iconDark: "/knowledge/transitions-dark.png",
    topic: "Motion",
  },
  {
    title: "Amicro",
    description: "170+ free micro-interactions: animated buttons, 3D cards, loaders and text effects.",
    href: "https://amicro.dev",
    icon: "/knowledge/amicro.png",
    topic: "Motion",
  },
  {
    title: "animos",
    description: "Motion templates for showing off a design. Drop in screens, tweak, and export MP4 or WebM in the browser.",
    href: "https://animos.app",
    icon: "/knowledge/animos.png",
    topic: "Motion",
  },

  // Sound
  {
    title: "Cuelume",
    description: "Tiny interaction sounds synthesized live with Web Audio. No audio files, no dependencies.",
    href: "https://cuelume.dev",
    icon: "/knowledge/cuelume.png",
    topic: "Sound",
  },

  // Engineering
  {
    title: "Next.js docs",
    description: "The framework this site runs on. I read the guide for each feature before I use it.",
    href: "https://nextjs.org/docs",
    icon: "/knowledge/nextjs.png",
    topic: "Engineering",
  },
];
