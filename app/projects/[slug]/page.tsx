import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ProductLanding, type LandingAction } from "@/components/product-landing/product-landing";
import { FinlioStage } from "@/components/stages/finlio-stage";
import { JobsStage } from "@/components/stages/jobs-stage";
import { KivoStage } from "@/components/stages/kivo-stage";
import { TidyStage } from "@/components/stages/tidy-stage";
import { projects, type Project } from "@/content/projects";
import { landingSlugs, projectIcon } from "@/lib/project-media";
import { alternates } from "@/lib/seo";

// What each landing page says beyond content/projects.ts: the hero line, the buttons,
// the stageshow demo and the feature grid. Clipy has its own page.
type Landing = {
  lead: string;
  actions: LandingAction[];
  note?: string;
  stage?: ReactNode;
  command?: { title: string; command: string; note?: string };
  features: { title: string; body: string }[];
};

const LANDINGS: Partial<Record<Project["slug"], Landing>> = {
  finlio: {
    lead: "One view of your money, and a plain-English brief before the market opens.",
    actions: [
      { label: "Visit finlio.app", href: "https://www.finlio.app", kind: "primary" },
      { label: "Read the story", href: "/blog/finlio", kind: "link" },
    ],
    note: "Early access · Web first, phones later · Not investment advice",
    stage: <FinlioStage />,
    features: [
      { title: "One view of your money", body: "Savings, SIPs, stocks and EPF in one picture, so you stop being the integration layer between your own accounts." },
      { title: "A brief before the open", body: "A short morning note, in regular English, on why the things you already own might move today." },
      { title: "Taps you when it matters", body: "Not another dashboard waiting for you to be disciplined. It speaks up when something in your money is about to change." },
      { title: "Local by default", body: "Money is personal. The default is local, readable and easy to take with you. The cloud is a choice, not the price of entry." },
      { title: "Not a broker", body: "Finlio doesn't tell you what to buy. It explains what you have and what's moving around it." },
      { title: "One thought, done well", body: "The hard part is deciding what not to build, so the product keeps feeling like a single, calm idea." },
    ],
  },
  kivo: {
    lead: "Hold a key, speak, and clean punctuated text appears at your cursor. In any app, on your Mac.",
    actions: [{ label: "Visit trykivo.space", href: "https://www.trykivo.space/", kind: "primary" }],
    note: "macOS · Runs entirely on-device · Built with Rust and Tauri",
    stage: <KivoStage />,
    features: [
      { title: "Hold a key, speak", body: "Press and hold, talk, let go. The words land where your cursor is, ready to send." },
      { title: "Clean on the first pass", body: "Punctuation and capitals included, so there's no editing round after you speak." },
      { title: "Any app", body: "Mail, chat, notes, your editor: if it takes text, Kivo can type into it." },
      { title: "Never leaves your Mac", body: "Transcription runs on-device. Your microphone isn't streamed to a server." },
      { title: "Three times your typing", body: "Most people speak around 150 words a minute and type around 50. Kivo closes that gap." },
      { title: "Light and native", body: "A small Rust and Tauri app that stays out of the way until you hold the key." },
    ],
  },
  tidy: {
    lead: "Find caches, large files, duplicates and app leftovers, then clean them up safely. Free, open source and native to your Mac.",
    actions: [
      // a fixed asset name on the latest release, so this always fetches the newest build
      { label: "Download for Mac", href: "https://github.com/Gokulakrishnxn/Tidy/releases/latest/download/Tidy.dmg", kind: "primary" },
      { label: "GitHub", href: "https://github.com/Gokulakrishnxn/Tidy", kind: "github" },
    ],
    note: "Free and open source · macOS 14 Sonoma or later · Apple Silicon and Intel",
    stage: <TidyStage />,
    command: {
      title: "Or build it yourself",
      command: "git clone https://github.com/Gokulakrishnxn/Tidy.git && cd Tidy && ./scripts/build-release.sh",
      note: "Needs Xcode and XcodeGen (brew install xcodegen). The first time you open a downloaded copy, right-click Tidy and choose Open: it's free, so it isn't notarized with a paid Apple account.",
    },
    features: [
      { title: "Smart Scan", body: "One click checks caches, logs and developer junk, measures the Trash and shows system health at a glance." },
      { title: "Nothing lost by mistake", body: "Results come first and cleaned items go to the Trash, so anything can be put back. Large files and duplicates start unselected." },
      { title: "Uninstall completely", body: "Removes an app together with the support files, caches, preferences and containers it leaves in your Library." },
      { title: "Duplicates, byte for byte", body: "Matches files by size, then by SHA-256, and always keeps at least one copy of everything." },
      { title: "See what starts at login", body: "Lists the launch agents running in the background and lets you stop and remove your own." },
      { title: "Live performance", body: "CPU, memory and disk gauges with two-minute history charts, plus a menu bar monitor and a list of the apps using the most memory." },
    ],
  },
  jobs: {
    lead: "India's labour market as one interactive treemap: 367 occupations by pay, growth, education and AI exposure.",
    actions: [{ label: "View on GitHub", href: "https://github.com/Gokulakrishnxn/Jobs", kind: "github" }],
    note: "Open data · Python · Adapted from Andrej Karpathy's US Job Market Visualizer",
    stage: <JobsStage />,
    command: {
      title: "Run it locally",
      command: "uv sync && cd india/site && python -m http.server 8001",
      note: "Then open localhost:8001. Rebuilding the data needs a Gemini API key; the README walks through each step.",
    },
    features: [
      { title: "Every occupation, sized by people", body: "367 occupations and about 362.5M workers, each tile as large as the number of people who do that job." },
      { title: "Four lenses", body: "Colour the whole market by estimated pay, growth outlook, education or AI exposure, and watch the picture change." },
      { title: "Official where it exists", body: "NCO-2015 for what jobs are called, Census 2011 for who does them, PLFS 2023-24 for what they earn." },
      { title: "Honest about estimates", body: "India has no official growth outlook or AI exposure by occupation. Those layers are LLM estimates, and the site says so." },
      { title: "Nothing dropped", body: "Occupations without a confident census match are folded into an 'unclassified' tile, so totals still match the real count." },
      { title: "A lens, not a report", body: "Built to make a large, messy dataset easy to explore, not to be cited as a labour market statistic." },
    ],
  },
  quarix: {
    lead: "A small design and AI engineering studio building websites, AI agents and apps for businesses and founders.",
    actions: [{ label: "Visit quarix.one", href: "https://www.quarix.one", kind: "primary" }],
    note: "Studio · 50+ clients since 2023",
    features: [
      { title: "Websites", body: "Fast, calm sites that feel like they were always this simple." },
      { title: "AI agents", body: "Assistants and automations grounded in a business's own data." },
      { title: "Mobile apps", body: "Native-feeling apps, shipped when the product on the desk is already good." },
      { title: "Custom software", body: "The unglamorous systems that keep a business running." },
    ],
  },
};

const getProject = (slug: string) =>
  landingSlugs.includes(slug as Project["slug"]) ? projects.find((p) => p.slug === slug) : undefined;

export function generateStaticParams() {
  return landingSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  const path = `/projects/${project.slug}`;
  return {
    title: project.name,
    description: project.description,
    alternates: alternates(path),
    openGraph: { title: project.name, description: project.description, url: path, type: "article" },
  };
}

export default function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <Page params={params} />
    </Suspense>
  );
}

async function Page({ params }: { params: PageProps<"/projects/[slug]">["params"] }) {
  const { slug } = await params;
  const project = getProject(slug);
  const landing = project && LANDINGS[project.slug];
  if (!project || !landing) notFound();

  return (
    <ProductLanding
      name={project.name}
      icon={projectIcon[project.slug]}
      lead={landing.lead}
      actions={landing.actions}
      note={landing.note}
      stage={landing.stage}
      command={landing.command}
      features={landing.features}
      why={<p>{project.why}</p>}
    />
  );
}
