import type { Post } from "@/content/posts";
import { site } from "@/lib/site";

// Publishes a post by committing it straight to GitHub; Vercel deploys the push.
// One commit adds the MDX file and its entry in content/posts.json.

const REPO = process.env.GITHUB_REPO ?? "Gokulakrishnxn/gokulakrishnan";
const BRANCH = process.env.GITHUB_BRANCH ?? "main";
const AUTHOR = { name: "Gokulakrishnan", email: "Gokulakrishnxn@gmail.com" };

export const CATEGORIES = ["Design", "Product", "AI", "Life", "Engineering"];

export type Draft = { title: string; summary: string; category: string; body: string };

export class PublishError extends Error {}

export function validateDraft(input: Record<string, unknown>): Draft {
  const text = (key: string, max: number) => {
    const value = input[key];
    if (typeof value !== "string" || !value.trim()) throw new PublishError(`"${key}" is required.`);
    if (value.length > max) throw new PublishError(`"${key}" is longer than ${max} characters.`);
    return value.trim();
  };
  const draft = {
    title: text("title", 120),
    summary: text("summary", 240),
    category: text("category", 30),
    body: text("body", 40_000),
  };
  const category = CATEGORIES.find((c) => c.toLowerCase() === draft.category.toLowerCase());
  if (!category) throw new PublishError(`"category" must be one of ${CATEGORIES.join(", ")}.`);
  if (draft.body.split(/\s+/).length < 80) throw new PublishError("The body is too short for a post.");
  return { ...draft, category };
}

export function slugify(title: string) {
  return (
    title
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60)
      .replace(/-+$/, "") || "post"
  );
}

// MDX treats { } < and import/export lines as code. Escape them outside code
// so a post can only ever be text, never something that runs at build time.
export function toSafeMdx(markdown: string, title: string) {
  let body = markdown.replace(/\r\n?/g, "\n").trim();
  // the page already prints the title
  const firstLine = body.split("\n")[0].replace(/^#\s+/, "").trim();
  if (/^#\s/.test(body) && firstLine.toLowerCase() === title.toLowerCase()) {
    body = body.slice(body.indexOf("\n") + 1).trimStart();
  }

  let inFence = false;
  const lines = body.split("\n").map((line) => {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      return line;
    }
    if (inFence) return line;
    const escaped = line
      .split(/(`[^`\n]*`)/)
      .map((part, i) => (i % 2 ? part : part.replace(/([{}<])/g, "\\$1")))
      .join("");
    return escaped.replace(/^(\s*)(import|export)\b/, (_, space, word) => `${space}&#${word.charCodeAt(0)};${word.slice(1)}`);
  });
  if (inFence) lines.push("```");
  return lines.join("\n") + "\n";
}

async function github<T>(path: string, init?: RequestInit): Promise<T> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new PublishError("Publishing isn't set up: GITHUB_TOKEN is missing.");
  const res = await fetch(`https://api.github.com/repos/${REPO}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
    },
    cache: "no-store",
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`GitHub ${init?.method ?? "GET"} ${path} failed: ${res.status} ${detail.slice(0, 200)}`);
  }
  return res.json() as Promise<T>;
}

export async function readPublishedPosts(): Promise<Post[]> {
  const file = await github<{ content: string }>(`/contents/content/posts.json?ref=${BRANCH}`);
  return JSON.parse(Buffer.from(file.content, "base64").toString("utf8"));
}

function today() {
  // en-CA formats as YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", { timeZone: site.location.timeZone }).format(new Date());
}

export async function publishPost(draft: Draft) {
  const ref = await github<{ object: { sha: string } }>(`/git/ref/heads/${BRANCH}`);
  const parent = ref.object.sha;
  const commit = await github<{ tree: { sha: string } }>(`/git/commits/${parent}`);
  const existing = await readPublishedPosts();

  const base = slugify(draft.title);
  let slug = base;
  for (let n = 2; existing.some((p) => p.slug === slug); n++) slug = `${base}-${n}`;

  const post: Post = {
    slug,
    title: draft.title,
    date: today(),
    summary: draft.summary,
    category: draft.category,
  };
  const posts = [post, ...existing].sort((a, b) => b.date.localeCompare(a.date));

  const tree = await github<{ sha: string }>("/git/trees", {
    method: "POST",
    body: JSON.stringify({
      base_tree: commit.tree.sha,
      tree: [
        { path: `content/blog/${slug}.mdx`, mode: "100644", type: "blob", content: toSafeMdx(draft.body, draft.title) },
        { path: "content/posts.json", mode: "100644", type: "blob", content: JSON.stringify(posts, null, 2) + "\n" },
      ],
    }),
  });

  const now = new Date().toISOString();
  const created = await github<{ sha: string }>("/git/commits", {
    method: "POST",
    body: JSON.stringify({
      message: `post: ${draft.title.toLowerCase()}`,
      tree: tree.sha,
      parents: [parent],
      author: { ...AUTHOR, date: now },
      committer: { ...AUTHOR, date: now },
    }),
  });

  // not forced: if main moved meanwhile this fails and nothing is overwritten
  await github(`/git/refs/heads/${BRANCH}`, {
    method: "PATCH",
    body: JSON.stringify({ sha: created.sha, force: false }),
  });

  return { slug, url: `${site.url}/blog/${slug}`, commit: created.sha };
}
