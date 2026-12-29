/*
 * The knowledge base: every link worth keeping. To add one, put a line under its topic:
 *
 *   { title: "Name", href: "https://…", about: "Why it is worth opening." },
 *
 * It can be a site, a YouTube channel, one video or a UI library. The icon is optional: save a small square
 * picture in public/knowledge and give its file name. Without one, videos get a play mark and the rest get a letter.
 * For a new topic, add another { topic, links } block. Topics show in this order.
 */

export type Source = {
  title: string;
  href: string;
  about: string;
  icon?: string;
  /** A second picture for the dark theme. */
  iconDark?: string;
  /** A plain black mark, drawn white on the dark theme. */
  black?: boolean;
  /** Set it when the link isn't in English. */
  language?: string;
};

export const knowledge: { topic: string; links: Source[] }[] = [
  {
    topic: "Learning",
    links: [
      {
        title: "Claude Academy", href: "https://academy.claude.com", icon: "claude-academy.png",
        about: "Anthropic's free courses on Claude Code, the Claude API, MCP and AI fluency. Finish one and you earn a certificate.",
      },
      {
        title: "Prompt Engineering Guide", href: "https://www.promptingguide.ai", icon: "promptingguide.png", iconDark: "promptingguide-dark.png",
        about: "An open guide to prompting LLMs, from zero-shot and few-shot to chain-of-thought, with examples for each technique.",
      },
      {
        title: "AI Hero", href: "https://www.aihero.dev", icon: "aihero.png", black: true,
        about: "Matt Pocock's posts and videos on AI engineering, for developers who want to build with AI without dropping the fundamentals.",
      },
    ],
  },
  {
    topic: "YouTube",
    links: [
      {
        title: "Theo", href: "https://www.youtube.com/@theo", icon: "yt-theo.jpg",
        about: "Creator of T3 Code, on AI coding tools, the labs behind them, and what is changing for developers.",
      },
      {
        title: "ByteMonk", href: "https://www.youtube.com/@ByteMonk", icon: "yt-bytemonk.jpg",
        about: "Breakdowns of how real systems work, like Uber's driver tracking, and how teams run AI agents at scale.",
      },
      {
        title: "Prompt Engineering", href: "https://www.youtube.com/@engineerprompt", icon: "yt-engineerprompt.jpg",
        about: "An ML PhD and Google Developer Expert on evals, model training and agents, without the hype.",
      },
      {
        title: "AI Engineer", href: "https://www.youtube.com/@aiDotEngineer", icon: "yt-aidotengineer.jpg",
        about: "Free talks from the AI Engineer conferences, where the people building with AI show how they do it.",
      },
      {
        title: "Programming with Mosh", href: "https://www.youtube.com/@programmingwithmosh", icon: "yt-programmingwithmosh.jpg",
        about: "Clear, practical coding tutorials from a software engineer with over 20 years of experience.",
      },
      {
        title: "1littlecoder", href: "https://www.youtube.com/@1littlecoder", icon: "yt-1littlecoder.jpg",
        about: "Practical AI news and quick hands-on tests of new models as they ship.",
      },
      {
        title: "Silicon Valley Girl", href: "https://www.youtube.com/@SiliconValleyGirl", icon: "yt-siliconvalleygirl.jpg",
        about: "Marina Mogilko's weekly podcast with the founders and CEOs building AI.",
      },
      {
        title: "Applied with AI", href: "https://www.youtube.com/@appliedwithai", icon: "yt-appliedwithai.jpg", language: "Tamil",
        about: "An enterprise cloud architect building real AI systems step by step: agents, memory and context engineering.",
      },
      {
        title: "Data Science with Keerthi", href: "https://www.youtube.com/@ds_with_keerthi", icon: "yt-ds_with_keerthi.jpg", language: "Tamil",
        about: "LLMs, transformers and AI agents explained from scratch, for beginners.",
      },
      {
        title: "Finance Boosan", href: "https://www.youtube.com/@finance.boosan", icon: "yt-finance-boosan.jpg", language: "Tamil",
        about: "Investing, the Indian stock market and personal finance, made simple.",
      },
    ],
  },
  {
    topic: "Research",
    links: [
      {
        title: "Hacker Papers", href: "https://academy.dair.ai/papers/collections/hacker-papers", icon: "dair.png", black: true,
        about: "The arXiv papers Hacker News keeps bringing up, ranked by how long they have stayed in the conversation.",
      },
      {
        title: "alphaXiv", href: "https://www.alphaxiv.org", icon: "alphaxiv.png",
        about: "Read and discuss arXiv papers, see what is trending, and follow the researchers behind them.",
      },
    ],
  },
  {
    topic: "Inspiration",
    links: [
      {
        title: "Refero", href: "https://refero.design", icon: "refero.png",
        about: "Tens of thousands of real web and iOS screens, with search that finds a pattern fast.",
      },
      {
        title: "Mobbin", href: "https://mobbin.com", icon: "mobbin.png",
        about: "Over 600,000 screenshots of mobile and web apps, searchable by screen and flow.",
      },
      {
        title: "Vibrant Design", href: "https://vibrant.design", icon: "vibrant.png",
        about: "Curated websites, sections and UI, saved to moodboards and turned into notes an AI agent can build from.",
      },
      {
        title: "before.click", href: "https://before.click", icon: "before-click.png",
        about: "The best App Store screenshot designs from real iOS apps, in one gallery.",
      },
      {
        title: "benji.org", href: "https://benji.org", icon: "benji.png", black: true,
        about: "The site I had open while designing this one. One narrow column, short first-person lines, no hero.",
      },
      {
        title: "Bear Blog", href: "https://bearblog.dev", icon: "bearblog.png", black: true,
        about: "Proof that a blog can be a plain list of posts, newest first, and nothing else.",
      },
    ],
  },
  {
    topic: "Components",
    links: [
      {
        title: "21st", href: "https://21st.dev", icon: "21st.png",
        about: "12,000+ React and Tailwind components, templates and shadcn themes from design engineers.",
      },
      {
        title: "shadcn/ui", href: "https://ui.shadcn.com", icon: "shadcn.png",
        about: "Components you copy into your project and own, instead of a library you fight.",
      },
      {
        title: "Arc UI", href: "https://uiarc.dev", icon: "arc-ui.png",
        about: "Animated components and blocks for shadcn and Next.js, with an MCP server so an AI agent can build with them.",
      },
      {
        title: "Beautiful UI", href: "https://beautifului.dev", icon: "beautiful-ui.png",
        about: "Copy-paste pieces for AI interfaces: chat, thinking states and human-in-the-loop approvals.",
      },
      {
        title: "23rd", href: "https://23rd.dev", icon: "23rd.png",
        about: "An opinionated shadcn registry of shaders, backgrounds, footers and interactive UI.",
      },
      {
        title: "useLayouts", href: "https://uselayouts.com", icon: "uselayouts.png",
        about: "Free animated React components built with Motion and Tailwind. Copy the code or add it with the shadcn CLI.",
      },
      {
        title: "beUI", href: "https://beui.dev", icon: "beui.png",
        about: "Animated components for React, Next.js and React Native, built with Motion, Tailwind and Reanimated.",
      },
      {
        title: "Rare UI", href: "https://www.rareui.com", icon: "rareui.png",
        about: "Uncommon animated React components built with Tailwind and Motion, installed with the shadcn CLI.",
      },
      {
        title: "EasyUI", href: "https://easyui.site", icon: "easyui.png",
        about: "Open-source animated components for Tailwind, with live demos and TypeScript source.",
      },
      {
        title: "ObsidianUI", href: "https://obsidianui.dev", icon: "obsidianui.png",
        about: "React and Tailwind components, blocks and landing page templates.",
      },
      {
        title: "Bencho", href: "https://bencho.dev", icon: "bencho.png",
        about: "Interactive blocks grouped by gesture: slide, drag, press, swipe. Everything is live, so you tweak before you copy.",
      },
    ],
  },
  {
    topic: "Skills",
    links: [
      {
        title: "AI UX Playground", href: "https://aiuxplayground.com/skills", icon: "aiuxplayground.png",
        about: "180+ handpicked SKILL.md files for UX, writing, accessibility and design systems, ready for Claude Code or Cursor.",
      },
      {
        title: "Stageshow", href: "https://benji.org/stageshow", icon: "benji.png", black: true,
        about: "Benji Taylor's skill for faux UI: your agent builds a product demo, films it and fixes what it finds, as a plain React component.",
      },
    ],
  },
  {
    topic: "Motion",
    links: [
      {
        title: "transitions.dev", href: "https://transitions.dev", icon: "transitions-light.png", iconDark: "transitions-dark.png",
        about: "CSS transition snippets with consistent durations and easing.",
      },
      {
        title: "Amicro", href: "https://amicro.dev", icon: "amicro.png",
        about: "170+ free micro-interactions: animated buttons, 3D cards, loaders and text effects.",
      },
      {
        title: "animos", href: "https://animos.app", icon: "animos.png",
        about: "Motion templates for showing off a design. Drop in screens, tweak, and export MP4 or WebM in the browser.",
      },
    ],
  },
  {
    topic: "Sound",
    links: [
      {
        title: "Cuelume", href: "https://cuelume.dev", icon: "cuelume.png",
        about: "Tiny interaction sounds synthesized live with Web Audio. No audio files, no dependencies.",
      },
    ],
  },
  {
    topic: "Engineering",
    links: [
      {
        title: "Next.js docs", href: "https://nextjs.org/docs", icon: "nextjs.png",
        about: "The framework this site runs on. I read the guide for each feature before I use it.",
      },
    ],
  },
];
