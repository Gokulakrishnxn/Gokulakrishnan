import type { Post } from "@/content/posts";
import { site } from "@/lib/site";

// Publishes posts by committing straight to GitHub; Vercel deploys the push.
// Every change is one commit that touches the MDX file and its entry in content/posts.json.

const REPO = process.env.GITHUB_REPO ?? "Gokulakrishnxn/gokulakrishnan";
const BRANCH = process.env.GITHUB_BRANCH ?? "main";
const AUTHOR = { name: "Gokulakrishnan", email: "Gokulakrishnxn@gmail.com" };

export const CATEGORIES = ["Design", "Product", "AI", "Life", "Engineering"];

// what the editor holds: Bear-style attributes plus the Markdown body
export type Fields = { title: string; link: string; date: string; category: string; summary: string; body: string };
export const ATTRIBUTES = ["title", "link", "date", "category", "summary"] as const;

export type Draft = { title: string; slug: string; date: string; summary: string; category: string; body: string };

export class PublishError extends Error {}

class GitHubError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

// what to tell the owner when GitHub says no, usually a token set up the wrong way
export function explainGitHubError(err: unknown): string | null {
  if (err instanceof PublishError) return err.message;
  if (!(err instanceof GitHubError)) return null;
  if (err.status === 401) return "GitHub rejected GITHUB_TOKEN. It may be mistyped or expired; make a new one and redeploy.";
  if (err.status === 403) return "GITHUB_TOKEN can't write to the repo. Give it Contents: Read and write.";
  if (err.status === 404) return `GITHUB_TOKEN can't see ${REPO}. Add this repository to the token's access.`;
  return `GitHub answered ${err.status}. Try again in a minute.`;
}

export const canPublish = () => Boolean(process.env.GITHUB_TOKEN);

export function toHeader(fields: Partial<Fields>) {
  return ATTRIBUTES.map((key) => `${key}: ${fields[key] ?? ""}`).join("\n");
}

// "key: value" lines, like the attribute box above a Bear post
export function parseHeader(header: string): Omit<Fields, "body"> {
  const fields = { title: "", link: "", date: "", category: "", summary: "" };
  for (const raw of header.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const match = line.match(/^([a-z_]+)\s*:\s*(.*)$/i);
    const key = match?.[1].toLowerCase() as (typeof ATTRIBUTES)[number] | undefined;
    if (!match || !key || !ATTRIBUTES.includes(key)) {
      throw new PublishError(`"${line.slice(0, 40)}" isn't an attribute. Use ${ATTRIBUTES.join(", ")}.`);
    }
    fields[key] = match[2].trim();
  }
  return fields;
}

export function validateDraft(fields: Fields, { isNew }: { isNew: boolean }): Draft {
  const text = (key: keyof Fields, max: number) => {
    const value = fields[key].trim();
    if (!value) throw new PublishError(`Add a ${key} before publishing.`);
    if (value.length > max) throw new PublishError(`The ${key} is longer than ${max} characters.`);
    return value;
  };
  const title = text("title", 120);
  const summary = text("summary", 240);
  const body = text("body", 60_000);
  const category = CATEGORIES.find((c) => c.toLowerCase() === fields.category.trim().toLowerCase());
  if (!category) throw new PublishError(`The category must be one of ${CATEGORIES.join(", ")}.`);

  const date = fields.date.trim() || today();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) {
    throw new PublishError("The date should look like 2026-11-03.");
  }
  // a published post keeps its link, so old URLs never break
  const slug = isNew ? slugify(fields.link.trim() || title) : fields.link.trim();
  return { title, slug, date, summary, category, body };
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

// the reverse of toSafeMdx, so the editor shows what was typed
export function fromSafeMdx(mdx: string) {
  let inFence = false;
  return mdx
    .split("\n")
    .map((line) => {
      if (/^\s*(```|~~~)/.test(line)) {
        inFence = !inFence;
        return line;
      }
      if (inFence) return line;
      return line
        .split(/(`[^`\n]*`)/)
        .map((part, i) => (i % 2 ? part : part.replace(/\\([{}<])/g, "$1")))
        .join("")
        .replace(/^(\s*)&#(105|101);(mport|xport)\b/, (_, space, code, rest) => space + String.fromCharCode(Number(code)) + rest);
    })
    .join("\n")
    .trim();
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
    throw new GitHubError(res.status, `GitHub ${init?.method ?? "GET"} ${path} failed: ${res.status} ${detail.slice(0, 200)}`);
  }
  return res.json() as Promise<T>;
}

async function readFile(path: string) {
  const file = await github<{ content: string }>(`/contents/${path}?ref=${BRANCH}`);
  return Buffer.from(file.content, "base64").toString("utf8");
}

export async function readPublishedPosts(): Promise<Post[]> {
  return JSON.parse(await readFile("content/posts.json"));
}

export async function readPostSource(slug: string) {
  const post = (await readPublishedPosts()).find((p) => p.slug === slug);
  if (!post) return null;
  return { post, body: fromSafeMdx(await readFile(`content/blog/${slug}.mdx`)) };
}

function today() {
  // en-CA formats as YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", { timeZone: site.location.timeZone }).format(new Date());
}

// content null deletes the file; base64 adds a binary one (an image)
type FileChange = { path: string; content: string | null } | { path: string; base64: string };

async function commit(message: string, files: FileChange[]) {
  const ref = await github<{ object: { sha: string } }>(`/git/ref/heads/${BRANCH}`);
  const parent = ref.object.sha;
  const head = await github<{ tree: { sha: string } }>(`/git/commits/${parent}`);

  const tree = await github<{ sha: string }>("/git/trees", {
    method: "POST",
    body: JSON.stringify({
      base_tree: head.tree.sha,
      tree: await Promise.all(
        files.map(async (file) => {
          const entry = { path: file.path, mode: "100644", type: "blob" };
          if ("base64" in file) {
            const blob = await github<{ sha: string }>("/git/blobs", {
              method: "POST",
              body: JSON.stringify({ content: file.base64, encoding: "base64" }),
            });
            return { ...entry, sha: blob.sha };
          }
          return file.content === null ? { ...entry, sha: null } : { ...entry, content: file.content };
        }),
      ),
    }),
  });

  const now = new Date().toISOString();
  const created = await github<{ sha: string }>("/git/commits", {
    method: "POST",
    body: JSON.stringify({
      message,
      tree: tree.sha,
      parents: [parent],
      author: { ...AUTHOR, date: now },
      committer: { ...AUTHOR, date: now },
    }),
  });

  // not forced: if main moved meanwhile this fails and nothing is overwritten
  try {
    await github(`/git/refs/heads/${BRANCH}`, {
      method: "PATCH",
      body: JSON.stringify({ sha: created.sha, force: false }),
    });
  } catch (err) {
    if (err instanceof GitHubError && err.status === 422) throw new PublishError("The blog changed while saving. Try again.");
    throw err;
  }
  return created.sha;
}

const postsFile = (posts: Post[]) => ({
  path: "content/posts.json",
  content: JSON.stringify([...posts].sort((a, b) => b.date.localeCompare(a.date)), null, 2) + "\n",
});

// a new post when `existingSlug` is missing, otherwise an edit of that post
export async function savePost(draft: Draft, existingSlug?: string) {
  const existing = await readPublishedPosts();
  let slug = existingSlug ?? draft.slug;
  if (existingSlug) {
    if (!existing.some((p) => p.slug === existingSlug)) throw new PublishError("That post isn't published anymore.");
  } else {
    for (let n = 2; existing.some((p) => p.slug === slug); n++) slug = `${draft.slug}-${n}`;
  }

  const post: Post = { slug, title: draft.title, date: draft.date, summary: draft.summary, category: draft.category };
  await commit(`post: ${existingSlug ? "edit" : "add"} ${draft.title.toLowerCase()}`, [
    { path: `content/blog/${slug}.mdx`, content: toSafeMdx(draft.body, draft.title) },
    postsFile([post, ...existing.filter((p) => p.slug !== slug)]),
  ]);
  return { slug, url: `${site.url}/blog/${slug}` };
}

export async function deletePost(slug: string) {
  const existing = await readPublishedPosts();
  const post = existing.find((p) => p.slug === slug);
  if (!post) throw new PublishError("That post isn't published anymore.");
  await commit(`post: remove ${post.title.toLowerCase()}`, [
    { path: `content/blog/${slug}.mdx`, content: null },
    postsFile(existing.filter((p) => p.slug !== slug)),
  ]);
}

// Images live in public/blog/images, committed like posts. Only raster formats:
// an SVG served from the site could carry script.
const IMAGE_TYPES = [
  { ext: "jpg", magic: [0xff, 0xd8, 0xff] },
  { ext: "png", magic: [0x89, 0x50, 0x4e, 0x47] },
  { ext: "gif", magic: [0x47, 0x49, 0x46, 0x38] },
  { ext: "webp", magic: [0x52, 0x49, 0x46, 0x46], tail: [0x57, 0x45, 0x42, 0x50] },
];
export const IMAGE_MAX_BYTES = 3.5 * 1024 * 1024;
export const IMAGE_DIR = "/blog/images";

export async function uploadImage(bytes: Uint8Array, name: string) {
  if (bytes.length > IMAGE_MAX_BYTES) throw new PublishError("That image is over 3.5 MB.");
  const type = IMAGE_TYPES.find(
    (t) => t.magic.every((b, i) => bytes[i] === b) && (!t.tail || t.tail.every((b, i) => bytes[8 + i] === b)),
  );
  if (!type) throw new PublishError("Use a JPEG, PNG, GIF or WebP image.");

  const base = slugify(name.replace(/\.[a-z0-9]+$/i, "")).slice(0, 40);
  const file = `${today()}-${base}-${crypto.randomUUID().slice(0, 4)}.${type.ext}`;
  await commit(`post: add image ${file}`, [
    { path: `public${IMAGE_DIR}/${file}`, base64: Buffer.from(bytes).toString("base64") },
  ]);
  return { src: `${IMAGE_DIR}/${file}`, alt: name.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ").trim() };
}

// the raw media type, since the JSON form leaves out files over 1 MB
export async function readImage(file: string) {
  const res = await fetch(`https://api.github.com/repos/${REPO}/contents/public${IMAGE_DIR}/${file}?ref=${BRANCH}`, {
    headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, Accept: "application/vnd.github.raw" },
    cache: "no-store",
  });
  if (!res.ok) return null;
  return Buffer.from(await res.arrayBuffer());
}

// a just-uploaded image isn't deployed yet, so the preview reads it through the dashboard
export function imagePreviewUrl(src: string) {
  return src.startsWith(`${IMAGE_DIR}/`) ? `/admin/images/${src.slice(IMAGE_DIR.length + 1)}` : src;
}
