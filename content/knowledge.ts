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
  topic: "Learning" | "YouTube" | "Research" | "Inspiration" | "Components" | "Skills" | "Motion" | "Sound" | "Engineering";
  /** set when it isn't in English */
  language?: "Tamil";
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

  // YouTube
  {
    title: "Theo",
    description: "Creator of T3 Code, on AI coding tools, the labs behind them, and what is changing for developers.",
    href: "https://www.youtube.com/@theo",
    icon: "/knowledge/yt-theo.jpg",
    topic: "YouTube",
  },
  {
    title: "ByteMonk",
    description: "Breakdowns of how real systems work, like Uber's driver tracking, and how teams run AI agents at scale.",
    href: "https://www.youtube.com/@ByteMonk",
    icon: "/knowledge/yt-bytemonk.jpg",
    topic: "YouTube",
  },
  {
    title: "Prompt Engineering",
    description: "An ML PhD and Google Developer Expert on evals, model training and agents, without the hype.",
    href: "https://www.youtube.com/@engineerprompt",
    icon: "/knowledge/yt-engineerprompt.jpg",
    topic: "YouTube",
  },
  {
    title: "AI Engineer",
    description: "Free talks from the AI Engineer conferences, where the people building with AI show how they do it.",
    href: "https://www.youtube.com/@aiDotEngineer",
    icon: "/knowledge/yt-aidotengineer.jpg",
    topic: "YouTube",
  },
  {
    title: "Programming with Mosh",
    description: "Clear, practical coding tutorials from a software engineer with over 20 years of experience.",
    href: "https://www.youtube.com/@programmingwithmosh",
    icon: "/knowledge/yt-programmingwithmosh.jpg",
    topic: "YouTube",
  },
  {
    title: "1littlecoder",
    description: "Practical AI news and quick hands-on tests of new models as they ship.",
    href: "https://www.youtube.com/@1littlecoder",
    icon: "/knowledge/yt-1littlecoder.jpg",
    topic: "YouTube",
  },
  {
    title: "Silicon Valley Girl",
    description: "Marina Mogilko's weekly podcast with the founders and CEOs building AI.",
    href: "https://www.youtube.com/@SiliconValleyGirl",
    icon: "/knowledge/yt-siliconvalleygirl.jpg",
    topic: "YouTube",
  },
  {
    title: "Applied with AI",
    description: "An enterprise cloud architect building real AI systems step by step: agents, memory and context engineering.",
    href: "https://www.youtube.com/@appliedwithai",
    icon: "/knowledge/yt-appliedwithai.jpg",
    language: "Tamil",
    topic: "YouTube",
  },
  {
    title: "Data Science with Keerthi",
    description: "LLMs, transformers and AI agents explained from scratch, for beginners.",
    href: "https://www.youtube.com/@ds_with_keerthi",
    icon: "/knowledge/yt-ds_with_keerthi.jpg",
    language: "Tamil",
    topic: "YouTube",
  },
  {
    title: "Finance Boosan",
    description: "Investing, the Indian stock market and personal finance, made simple.",
    href: "https://www.youtube.com/@finance.boosan",
    icon: "/knowledge/yt-finance-boosan.jpg",
    language: "Tamil",
    topic: "YouTube",
  },

  // Research
  {
    title: "Hacker Papers",
    description: "The arXiv papers Hacker News keeps bringing up, ranked by how long they have stayed in the conversation.",
    href: "https://academy.dair.ai/papers/collections/hacker-papers",
    icon: "/knowledge/dair.png",
    invertInDark: true,
    topic: "Research",
  },
  {
    title: "alphaXiv",
    description: "Read and discuss arXiv papers, see what is trending, and follow the researchers behind them.",
    href: "https://www.alphaxiv.org",
    icon: "/knowledge/alphaxiv.png",
    topic: "Research",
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

  // Skills
  {
    title: "AI UX Playground",
    description: "180+ handpicked SKILL.md files for UX, writing, accessibility and design systems, ready for Claude Code or Cursor.",
    href: "https://aiuxplayground.com/skills",
    icon: "/knowledge/aiuxplayground.png",
    topic: "Skills",
  },
  {
    title: "Stageshow",
    description: "Benji Taylor's skill for faux UI: your agent builds a product demo, films it and fixes what it finds, as a plain React component.",
    href: "https://benji.org/stageshow",
    icon: "/knowledge/benji.png",
    invertInDark: true,
    topic: "Skills",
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
