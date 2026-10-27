import { posts } from "@/content/posts";
import { projects } from "@/content/projects";
import { redis } from "@/lib/redis";
import { site } from "@/lib/site";
import { getUmamiPageviews } from "@/lib/umami";

// only real pages get a counter, so nobody can fill Redis with made-up keys
const PAGES = new Set([
  "/",
  "/works",
  "/blog",
  "/resume",
  "/contact",
  "/privacy",
  "/playground",
  ...posts.map((post) => `/blog/${post.slug}`),
  ...projects.map((project) => `/works/${project.slug}`),
]);

// a new key per reset date, so moving site.viewsSince starts every counter at 0
const key = (path: string) => `views:${site.viewsSince}:page:${path}`;

async function views(path: string, hit: boolean) {
  // Umami is the source of truth when its API key is set (it records the visit itself)
  const umami = await getUmamiPageviews(path);
  if (umami !== null) return umami;
  if (!redis) return 0;
  return hit ? redis.incr(key(path)) : ((await redis.get<number>(key(path))) ?? 0);
}

function readPath(value: unknown) {
  return typeof value === "string" && PAGES.has(value) ? value : null;
}

export async function GET(req: Request) {
  const path = readPath(new URL(req.url).searchParams.get("path"));
  if (!path) return Response.json({ error: "Unknown page" }, { status: 400 });
  return Response.json({ views: await views(path, false) });
}

// POST counts a view; the client only posts once per page per browser session
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { path?: unknown } | null;
  const path = readPath(body?.path);
  if (!path) return Response.json({ error: "Unknown page" }, { status: 400 });
  return Response.json({ views: await views(path, true) });
}
