import { readFileSync } from "node:fs";
import path from "node:path";
import GithubSlugger from "github-slugger";
import type { RailTocItem } from "@/components/ui/rail-toc";

// mirrors rehype-slug so the ids match the rendered headings
export function getHeadings(slug: string): RailTocItem[] {
  const source = readFileSync(path.join(process.cwd(), "content/blog", `${slug}.mdx`), "utf8");
  const slugger = new GithubSlugger();
  const items: RailTocItem[] = [];

  for (const line of source.split("\n")) {
    const match = /^(#{2,3})\s+(.+?)\s*$/.exec(line);
    if (!match) continue;
    const label = match[2].replace(/[`*_]/g, "");
    items.push({ id: slugger.slug(label), label, depth: match[1].length - 2 });
  }
  return items;
}
