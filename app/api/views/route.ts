import { posts } from "@/content/posts";
import { redis } from "@/lib/redis";
import { site } from "@/lib/site";
import { landingSlugs } from "@/lib/project-media";
import { getUmamiPageviews } from "@/lib/umami";

// only real pages get a counter, so nobody can fill Redis with made-up keys
const PAGES = new Set([
  "/",
  "/blog",
  "/resume",
  "/contact",
  "/privacy",
  ...posts.map((post) => `/blog/${post.slug}`),
  ...[...landingSlugs, "clipy"].map((slug) => `/projects/${slug}`),
]);

// a new key per reset date, so moving site.viewsSince starts every counter at 0
const key = (path: string) => `views:${site.viewsSince}:page:${path}`;

// `source` says where the number came from, so a missing Umami key is easy to spot
async function views(path: string, hit: boolean) {
  // Umami is the source of truth when its API key is set (it records the visit itself)
  const umami = await getUmamiPageviews(path);
  if (umami !== null) return { views: umami, source: "umami" };
  if (!redis) return { views: 0, source: "none" };
  const count = hit ? await redis.incr(key(path)) : ((await redis.get<number>(key(path))) ?? 0);
  return { views: count, source: "redis" };
}

function readPath(value: unknown) {
  return typeof value === "string" && PAGES.has(value) ? value : null;
}

export async function GET(req: Request) {
  const path = readPath(new URL(req.url).searchParams.get("path"));
  if (!path) return Response.json({ error: "Unknown page" }, { status: 400 });
  return Response.json(await views(path, false));
}

// POST counts a view; the client only posts once per page per browser session
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { path?: unknown } | null;
  const path = readPath(body?.path);
  if (!path) return Response.json({ error: "Unknown page" }, { status: 400 });
  return Response.json(await views(path, true));
}
