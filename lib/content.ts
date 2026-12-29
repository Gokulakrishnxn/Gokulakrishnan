import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { Marked } from "marked";
import { slug } from "@/components/prose";

const root = path.join(process.cwd(), "content");

/** Sample entries are visible while you work on the site and never in a production build. */
const showSamples = process.env.NODE_ENV !== "production" || process.env.SHOW_SAMPLES === "1";

const md = new Marked({
  renderer: {
    heading({ tokens, depth, text }) {
      const inner = this.parser.parseInline(tokens);
      return depth === 2 ? `<h2 id="${slug(text)}" data-section>${inner}</h2>` : `<h3>${inner}</h3>`;
    },
  },
});

const read = (dir: string) =>
  fs.readdirSync(path.join(root, dir)).filter((f) => f.endsWith(".md")).map((f) => {
    const { data, content } = matter(fs.readFileSync(path.join(root, dir, f), "utf8"));
    const date = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : String(data.date ?? "");
    return { ...data, id: f.replace(/\.md$/, ""), date, html: md.parse(content.trim()) as string };
  });

export type Post = { id: string; title: string; line: string; date: string; html: string };
export const posts = () => (read("writing") as Post[]).sort((a, b) => b.date.localeCompare(a.date));

export const kinds = ["thought", "essay", "book", "passage", "trail"] as const;
export type Kind = (typeof kinds)[number];
export type Leaf = {
  id: string;
  kind: Kind;
  title?: string;
  by?: string;
  link?: string;
  from?: string;
  date: string;
  pages?: number;
  sample?: boolean;
  html: string;
};
export const leaves = () =>
  (read("dog-eared") as Leaf[]).filter((l) => showSamples || !l.sample).sort((a, b) => b.date.localeCompare(a.date));
