import { cookies } from "next/headers";
import { getPost } from "@/content/posts";
import { redis, VISITOR_COOKIE } from "@/lib/redis";
import { isReaction, MAX_REACTIONS_PER_VISITOR, type ReactionCounts } from "@/lib/reactions";

const key = (slug: string) => `reactions:${slug}`;

async function counts(slug: string): Promise<ReactionCounts> {
  const raw = (await redis?.hgetall<Record<string, number>>(key(slug))) ?? {};
  return Object.fromEntries(
    Object.entries(raw).filter(([name]) => isReaction(name)).map(([name, n]) => [name, Number(n)]),
  );
}

export async function GET(_req: Request, ctx: RouteContext<"/api/reactions/[slug]">) {
  const { slug } = await ctx.params;
  if (!getPost(slug)) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ counts: await counts(slug) });
}

export async function POST(req: Request, ctx: RouteContext<"/api/reactions/[slug]">) {
  const { slug } = await ctx.params;
  if (!getPost(slug)) return Response.json({ error: "Not found" }, { status: 404 });

  const body = (await req.json().catch(() => null)) as { emoji?: unknown } | null;
  if (!isReaction(body?.emoji)) {
    return Response.json({ error: "Unknown reaction" }, { status: 400 });
  }
  if (!redis) return Response.json({ counts: {} });

  const cookieStore = await cookies();
  let visitor = cookieStore.get(VISITOR_COOKIE)?.value;
  if (!visitor) {
    visitor = crypto.randomUUID();
    cookieStore.set(VISITOR_COOKIE, visitor, {
      httpOnly: true,
      sameSite: "lax",
      secure: true,
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }

  const mineKey = `${key(slug)}:v:${visitor}`;
  const mine = await redis.hincrby(mineKey, body.emoji, 1);
  if (mine <= MAX_REACTIONS_PER_VISITOR) {
    await redis.hincrby(key(slug), body.emoji, 1);
  }
  await redis.expire(mineKey, 60 * 60 * 24 * 365);

  return Response.json({ counts: await counts(slug) });
}
