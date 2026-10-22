import { cookies } from "next/headers";
import { getPost } from "@/content/posts";
import { redis, VISITOR_COOKIE } from "@/lib/redis";
import { isReaction, type ReactionCounts, type ReactionName } from "@/lib/reactions";

// One reaction per visitor per post, like LinkedIn: picking another switches it,
// sending null removes it. Totals live in a hash, each visitor's pick in its own key.
const key = (slug: string) => `reactions:${slug}`;
const pickKey = (slug: string, visitor: string) => `${key(slug)}:pick:${visitor}`;
const YEAR = 60 * 60 * 24 * 365;

async function counts(slug: string): Promise<ReactionCounts> {
  const raw = (await redis?.hgetall<Record<string, number>>(key(slug))) ?? {};
  return Object.fromEntries(
    Object.entries(raw)
      .filter(([name, n]) => isReaction(name) && Number(n) > 0)
      .map(([name, n]) => [name, Number(n)]),
  );
}

async function currentPick(slug: string, visitor: string | undefined) {
  if (!redis || !visitor) return null;
  const pick = await redis.get<string>(pickKey(slug, visitor));
  return isReaction(pick) ? pick : null;
}

export async function GET(_req: Request, ctx: RouteContext<"/api/reactions/[slug]">) {
  const { slug } = await ctx.params;
  if (!getPost(slug)) return Response.json({ error: "Not found" }, { status: 404 });
  const visitor = (await cookies()).get(VISITOR_COOKIE)?.value;
  return Response.json({ counts: await counts(slug), mine: await currentPick(slug, visitor) });
}

export async function POST(req: Request, ctx: RouteContext<"/api/reactions/[slug]">) {
  const { slug } = await ctx.params;
  if (!getPost(slug)) return Response.json({ error: "Not found" }, { status: 404 });

  const body = (await req.json().catch(() => null)) as { emoji?: unknown } | null;
  const next: ReactionName | null = body?.emoji === null ? null : isReaction(body?.emoji) ? body.emoji : null;
  if (body?.emoji !== null && !next) {
    return Response.json({ error: "Unknown reaction" }, { status: 400 });
  }
  if (!redis) return Response.json({ counts: {}, mine: next });

  const cookieStore = await cookies();
  let visitor = cookieStore.get(VISITOR_COOKIE)?.value;
  if (!visitor) {
    visitor = crypto.randomUUID();
    cookieStore.set(VISITOR_COOKIE, visitor, {
      httpOnly: true,
      sameSite: "lax",
      secure: true,
      path: "/",
      maxAge: YEAR,
    });
  }

  const previous = await currentPick(slug, visitor);
  if (previous !== next) {
    if (previous) await redis.hincrby(key(slug), previous, -1);
    if (next) {
      await redis.hincrby(key(slug), next, 1);
      await redis.set(pickKey(slug, visitor), next, { ex: YEAR });
    } else {
      await redis.del(pickKey(slug, visitor));
    }
  }

  return Response.json({ counts: await counts(slug), mine: next });
}
