import { site } from "@/lib/site";

// Every poster in the playground city. Walk up to one and open it.
export type Station = {
  id: string;
  kind: "project" | "page";
  title: string;
  note: string;
  why: string;
  meta: string;
  href: string;
  external?: boolean;
  color: string;
};

export const stations: Station[] = [
  {
    id: "aria",
    kind: "project",
    title: "ARIA",
    note: "A research assistant that answers with sources.",
    why: "Most AI sounds sure when it's guessing. ARIA finds the material that supports an answer and shows what it used, so research gets faster without getting sloppy.",
    meta: "Bnry Labs · AI Engineer",
    href: "/blog/aria",
    color: "#3b82f6",
  },
  {
    id: "finlio",
    kind: "project",
    title: "Finlio",
    note: "Know why your money moved.",
    why: "Your money lives in five apps and never in one room. Finlio watches what you own and sends a plain-English brief before the market opens, explaining why it might move.",
    meta: "2026 · Founder",
    href: site.links.finlio,
    external: true,
    color: "#22c55e",
  },
  {
    id: "kivo",
    kind: "project",
    title: "Kivo",
    note: "Turns voice into clean text.",
    why: "We speak at 150 words a minute and type at 50. Kivo puts clean, punctuated text at your cursor in under 300 ms, and your audio never leaves your Mac.",
    meta: "Open source · Rust",
    href: "/works/kivo",
    color: "#f97316",
  },
  {
    id: "quarix",
    kind: "project",
    title: "Quarix",
    note: "We design and build digital products.",
    why: "Great software shouldn't be only for big companies. Quarix is my small studio building websites, AI agents and apps for more than 50 clients.",
    meta: "Studio · Founder",
    href: site.links.quarix,
    external: true,
    color: "#a855f7",
  },
  {
    id: "works",
    kind: "page",
    title: "Works",
    note: "Everything I've shipped.",
    why: "Every project in one place, with the problem it solves, my role and where it stands today.",
    meta: "Index",
    href: "/works",
    color: "#f5c542",
  },
  {
    id: "blog",
    kind: "page",
    title: "Blog",
    note: "Notes on building things.",
    why: "How things were built: the decisions, the trade-offs and what I'd do again.",
    meta: "Writing",
    href: "/blog",
    color: "#ec4899",
  },
  {
    id: "resume",
    kind: "page",
    title: "Resume",
    note: "The one-page version.",
    why: "Experience, publications and skills on a single page. Read it here or download the PDF.",
    meta: "PDF",
    href: "/resume",
    color: "#e5e7eb",
  },
  {
    id: "github",
    kind: "page",
    title: "GitHub",
    note: "Code and side projects.",
    why: "Open source work, experiments and the commits behind this city.",
    meta: "@Gokulakrishnxn",
    href: site.links.github,
    external: true,
    color: "#94a3b8",
  },
  {
    id: "linkedin",
    kind: "page",
    title: "LinkedIn",
    note: "Work history and updates.",
    why: "Where I share what I'm working on and meet people building with AI.",
    meta: "Connect",
    href: site.links.linkedin,
    external: true,
    color: "#0ea5e9",
  },
  {
    id: "contact",
    kind: "page",
    title: "Contact",
    note: "Let's build something.",
    why: "Have something interesting in mind? Send a short brief. I usually reply within a day or two.",
    meta: "Say hello",
    href: "/contact",
    color: "#14b8a6",
  },
];
