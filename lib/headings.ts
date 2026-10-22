import { readFileSync } from "node:fs";
import path from "node:path";
import GithubSlugger from "github-slugger";
import type { RailTocItem } from "@/components/ui/rail-toc";

function readSource(slug: string) {
  return readFileSync(path.join(process.cwd(), "content/blog", `${slug}.mdx`), "utf8");
}

// mirrors rehype-slug so the ids match the rendered headings
export function getHeadings(slug: string): RailTocItem[] {
  const slugger = new GithubSlugger();
  const items: RailTocItem[] = [];

  for (const line of readSource(slug).split("\n")) {
    const match = /^(#{2,3})\s+(.+?)\s*$/.exec(line);
    if (!match) continue;
    const label = match[2].replace(/[`*_]/g, "");
    items.push({ id: slugger.slug(label), label, depth: match[1].length - 2 });
  }
  return items;
}

export function getReadingMinutes(slug: string) {
  const words = readSource(slug).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 230));
}
