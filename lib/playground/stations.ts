import { site } from "@/lib/site";

// Every beacon in the playground world. Walk up to one and open it.
export type Station = {
  id: string;
  title: string;
  note: string;
  href: string;
  external?: boolean;
  color: string;
};

export const stations: Station[] = [
  { id: "works", title: "Works", note: "Everything I've shipped", href: "/works", color: "#f5c542" },
  { id: "finlio", title: "Finlio", note: "Know why your money moved", href: site.links.finlio, external: true, color: "#22c55e" },
  { id: "quarix", title: "Quarix", note: "My design and AI studio", href: site.links.quarix, external: true, color: "#a855f7" },
  { id: "kivo", title: "Kivo", note: "Dictation that stays on your Mac", href: "/works/kivo", color: "#f97316" },
  { id: "aria", title: "ARIA", note: "Answers with sources", href: "/blog/aria", color: "#3b82f6" },
  { id: "blog", title: "Blog", note: "Notes on building things", href: "/blog", color: "#ec4899" },
  { id: "resume", title: "Resume", note: "The one-page version", href: "/resume", color: "#e5e7eb" },
  { id: "contact", title: "Contact", note: "Let's build something", href: "/contact", color: "#14b8a6" },
  { id: "github", title: "GitHub", note: "Code and side projects", href: site.links.github, external: true, color: "#94a3b8" },
];
