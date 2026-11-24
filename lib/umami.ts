import { site } from "@/lib/site";

const API = "https://api.umami.is/v1";

type Metric = number | { value: number };

const read = (metric: Metric | undefined) =>
  typeof metric === "number" ? metric : (metric?.value ?? 0);

// All-time page views for one path from Umami Cloud. Needs UMAMI_API_KEY
// (Umami → Settings → API keys). Cached for five minutes per path.
export async function getUmamiPageviews(path: string): Promise<number | null> {
  const key = process.env.UMAMI_API_KEY;
  if (!key) return null;

  const params = new URLSearchParams({
    startAt: String(Date.parse(`${site.viewsSince}T00:00:00Z`)),
    endAt: String(Date.now()),
    // older API versions filter by `url`, newer ones by `path`
    url: path,
    path,
  });
  try {
    const res = await fetch(`${API}/websites/${site.umamiWebsiteId}/stats?${params}`, {
      headers: { "x-umami-api-key": key, accept: "application/json" },
      next: { revalidate: 300 },
    });
    if (!res.ok) {
      // shows up in the Vercel logs; the counter falls back to Redis meanwhile
      console.warn(`Umami stats failed: ${res.status} ${(await res.text()).slice(0, 200)}`);
      return null;
    }
    const data = (await res.json()) as { pageviews?: Metric };
    return read(data.pageviews);
  } catch (err) {
    console.warn("Umami stats failed:", err);
    return null;
  }
}

// ---- public analytics panel -------------------------------------------------------------
// Everything below returns aggregates only (counts per country, browser, page...). No visitor
// IDs, IPs or sessions ever leave the server, and the Umami API key stays here.

export const RANGES = { "7d": 7, "30d": 30, all: null } as const;
export type Range = keyof typeof RANGES;

export type Row = { label: string; value: number };
export type Analytics = {
  range: Range;
  totals: { pageviews: number; visitors: number; visits: number; bounceRate: number; avgSeconds: number };
  online: number;
  series: { date: string; pageviews: number; visitors: number }[];
  countries: Row[];
  pages: Row[];
  referrers: Row[];
  browsers: Row[];
  systems: Row[];
  devices: Row[];
};

const DAY = 86_400_000;

async function umami<T>(path: string, params: Record<string, string>): Promise<T | null> {
  const key = process.env.UMAMI_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch(`${API}/websites/${site.umamiWebsiteId}/${path}?${new URLSearchParams(params)}`, {
      headers: { "x-umami-api-key": key, accept: "application/json" },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.warn(`Umami ${path} failed: ${res.status}`);
      return null;
    }
    return (await res.json()) as T;
  } catch (err) {
    console.warn(`Umami ${path} failed:`, err);
    return null;
  }
}

// null when the API key is missing or Umami is unreachable
export async function getAnalytics(range: Range): Promise<Analytics | null> {
  if (!process.env.UMAMI_API_KEY) return null;

  // rounded to the hour so every visitor shares one cached upstream response
  const endAt = Math.ceil(Date.now() / 3_600_000) * 3_600_000;
  const since = Date.parse(`${site.viewsSince}T00:00:00Z`);
  const days = RANGES[range];
  const startAt = days === null ? since : Math.max(since, endAt - days * DAY);
  const window = { startAt: String(startAt), endAt: String(endAt) };

  const metric = async (type: string): Promise<Row[]> => {
    const rows = await umami<{ x: string | null; y: number }[]>("metrics", { ...window, type, limit: "8" });
    return (rows ?? []).map((r) => ({ label: r.x || "Direct / unknown", value: r.y }));
  };

  const [stats, views, active, countries, pages, referrers, browsers, systems, devices] = await Promise.all([
    umami<Record<string, Metric>>("stats", window),
    umami<{ pageviews: { x: string; y: number }[]; sessions: { x: string; y: number }[] }>("pageviews", {
      ...window,
      unit: "day",
      timezone: site.location.timeZone,
    }),
    umami<{ visitors?: number }>("active", {}),
    metric("country"),
    metric("path"),
    metric("referrer"),
    metric("browser"),
    metric("os"),
    metric("device"),
  ]);
  if (!stats) return null;

  const visits = read(stats.visits);
  const sessions = new Map((views?.sessions ?? []).map((s) => [s.x.slice(0, 10), s.y]));
  return {
    range,
    totals: {
      pageviews: read(stats.pageviews),
      visitors: read(stats.visitors),
      visits,
      bounceRate: visits ? Math.round((read(stats.bounces) / visits) * 100) : 0,
      avgSeconds: visits ? Math.round(read(stats.totaltime) / visits) : 0,
    },
    online: active?.visitors ?? 0,
    series: (views?.pageviews ?? []).map((p) => ({
      date: p.x.slice(0, 10),
      pageviews: p.y,
      visitors: sessions.get(p.x.slice(0, 10)) ?? 0,
    })),
    countries,
    pages,
    referrers,
    browsers,
    systems,
    devices,
  };
}
