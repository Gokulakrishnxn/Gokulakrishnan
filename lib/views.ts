import { site } from "./site";

/*
 * How many times the home page has been opened. The number is kept in the same Redis counter
 * the last portfolio used, so it carries on from there. Needs UPSTASH_REDIS_REST_URL and
 * UPSTASH_REDIS_REST_TOKEN where the site is hosted.
 */
const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
const COUNTER = "views:2026-10-23:page:/";

/** Only the real site adds to the count. Working on it, or a preview of it, just reads. */
const counting = process.env.NODE_ENV === "production" && process.env.VERCEL_ENV !== "preview";

/** The count, or null when it can't be read. Never a made-up number. */
export async function views({ add = false } = {}): Promise<number | null> {
  try {
    if (url && token) {
      const res = await fetch(url, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify([add && counting ? "INCR" : "GET", COUNTER]),
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) throw new Error(`Redis answered ${res.status}`);
      return Number((await res.json()).result ?? 0);
    }
    // No database on this machine, so borrow the number the live site is showing.
    if (process.env.NODE_ENV === "development") {
      const res = await fetch(`${site.url}/api/views?path=/`, { cache: "no-store", signal: AbortSignal.timeout(5000) });
      if (res.ok) return (await res.json()).views ?? null;
    }
  } catch (error) {
    console.warn("Couldn't read the view count.", error);
  }
  return null;
}
