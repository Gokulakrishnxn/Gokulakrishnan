import Image from "next/image";
import { BarChart3, BookOpen, FileText, Layers, Mail } from "lucide-react";
import { HindustanLogo } from "@/components/hindustan-logo";
import { BnryLogo, FinlioLogo, GitHubIcon, KivoLogo, OpenAILogo, QuarixLogo, XIcon } from "@/components/icons";
import { IeeeMark } from "@/components/publications-list";
import { stack } from "@/content/stack";

// Names Acsah may mention, each with its logo. Longer names come first so
// "The Binary Holdings" wins over "Binary".
type Entity = { key: string; pattern: string; icon: React.ReactNode };

const tint = (color: string | null) => (color ? { color } : undefined);
const simple = (path: string, color: string | null) => (
  <svg viewBox="0 0 24 24" fill="currentColor" style={tint(color)} aria-hidden>
    <path d={path} />
  </svg>
);
const blueScreen = (
  <Image src="/logos/bluescreen.png" alt="" width={16} height={16} className="size-full scale-[1.3] object-contain" />
);

export const ENTITIES: Entity[] = [
  { key: "hits", pattern: "Hindustan Institute of Technology and Science|HITS", icon: <HindustanLogo /> },
  { key: "bluescreen", pattern: "Blue Screen Programming Club|Blue Screen Club", icon: blueScreen },
  { key: "bnry", pattern: "The Binary Holdings|Bnry Labs|BNRY", icon: <BnryLogo /> },
  { key: "aria", pattern: "ARIA", icon: <BnryLogo /> },
  { key: "kivo", pattern: "Kivo", icon: <KivoLogo /> },
  { key: "finlio", pattern: "Finlio", icon: <FinlioLogo /> },
  { key: "quarix", pattern: "Quarix", icon: <QuarixLogo /> },
  { key: "openai", pattern: "OpenAI", icon: <OpenAILogo /> },
  { key: "ieee", pattern: "IEEE", icon: <IeeeMark className="!h-[0.62em] !w-auto text-[#00629B] dark:text-[#5aa9dc]" /> },
  { key: "github", pattern: "GitHub", icon: <GitHubIcon /> },
  ...stack.map((tech) => ({
    key: `stack-${tech.name}`,
    pattern: tech.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
    icon: simple(tech.icon.path, tech.color),
  })),
];

const BY_KEY = new Map(ENTITIES.map((e) => [e.key, e]));

// one regex over every name, whole words only, longest first
export const ENTITY_REGEX = new RegExp(
  `(?<![\\w/])(${[...ENTITIES]
    .sort((a, b) => b.pattern.length - a.pattern.length)
    .map((e) => e.pattern)
    .join("|")})(?![\\w])`,
  "g",
);

export function entityFor(text: string): Entity | undefined {
  return ENTITIES.find((e) => new RegExp(`^(?:${e.pattern})$`).test(text));
}

// icon for a link, chosen by where it goes, falling back to its label
export function iconForLink(href: string, label: string): { key: string; icon: React.ReactNode } | undefined {
  const route = (key: string, icon: React.ReactNode) => ({ key, icon });
  if (href.startsWith("/works/")) {
    const slug = href.split("/")[2];
    const entity = BY_KEY.get(slug);
    if (entity) return entity;
  }
  if (href === "/works") return route("route-works", <Layers />);
  if (href.startsWith("/blog")) return route("route-blog", <BookOpen />);
  if (href.startsWith("/resume")) return route("route-resume", <FileText />);
  if (href.startsWith("/contact") || href.startsWith("mailto:")) return route("route-contact", <Mail />);
  if (href.startsWith("/analytics")) return route("route-analytics", <BarChart3 />);
  if (/github\.com/.test(href)) return BY_KEY.get("github");
  if (/(^|\/\/)(www\.)?(x|twitter)\.com/.test(href)) return route("x", <XIcon />);
  if (/finlio\.app/.test(href)) return BY_KEY.get("finlio");
  if (/quarix\.one/.test(href)) return BY_KEY.get("quarix");
  return entityFor(label);
}
