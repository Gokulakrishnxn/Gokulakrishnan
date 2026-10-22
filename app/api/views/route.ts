import { cookies } from "next/headers";
import { redis } from "@/lib/redis";
import { getUmamiVisitors } from "@/lib/umami";

const KEY = "views:site";
const SEEN_COOKIE = "gk_seen";

export async function POST() {
  // Umami is the source of truth when its API key is set
  const umami = await getUmamiVisitors();
  if (umami !== null) return Response.json({ views: umami, source: "umami" });

  if (!redis) return Response.json({ views: 0 });

  const cookieStore = await cookies();
  // count a visitor once per browser session
  if (cookieStore.get(SEEN_COOKIE)) {
    const views = (await redis.get<number>(KEY)) ?? 0;
    return Response.json({ views });
  }

  const views = await redis.incr(KEY);
  cookieStore.set(SEEN_COOKIE, "1", { httpOnly: true, sameSite: "lax", secure: true, path: "/" });
  return Response.json({ views });
}
