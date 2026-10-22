import { site } from "@/lib/site";

export const RANGES = {
  "24h": { label: "Last 24 hours", days: 1, unit: "hour" },
  "7d": { label: "Last 7 days", days: 7, unit: "day" },
  "30d": { label: "Last 30 days", days: 30, unit: "day" },
  "90d": { label: "Last 90 days", days: 90, unit: "day" },
} as const;
export type RangeKey = keyof typeof RANGES;
export const isRange = (value: unknown): value is RangeKey =>
  typeof value === "string" && value in RANGES;

export type Ranked = { label: string; value: number };
export type Totals = { views: number; visitors: number; visits: number; bounceRate: number; avgSeconds: number };
export type AnalyticsData = {
  range: RangeKey;
  sample: boolean;
  totals: Totals;
  previous: Totals | null;
  series: { date: string; views: number; visitors: number }[];
  pages: Ranked[];
  referrers: Ranked[];
  countries: Ranked[];
  devices: Ranked[];
  browsers: Ranked[];
  active: number | null;
};

const API = "https://api.umami.is/v1";
type Metric = number | { value: number; prev?: number } | undefined;
const num = (m: Metric) => (typeof m === "number" ? m : (m?.value ?? 0));
const prevOf = (m: Metric) => (typeof m === "object" ? m?.prev : undefined);

async function umami<T>(path: string, params: Record<string, string>, key: string): Promise<T | null> {
  const qs = new URLSearchParams(params);
  try {
    const res = await fetch(`${API}/websites/${site.umamiWebsiteId}${path}?${qs}`, {
      headers: { "x-umami-api-key": key, accept: "application/json" },
      next: { revalidate: 300 },
    });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

function totalsFrom(views: number, visitors: number, visits: number, bounces: number, totaltime: number): Totals {
  return {
    views,
    visitors,
    visits,
    bounceRate: visits ? Math.min(1, bounces / visits) : 0,
    avgSeconds: visits ? totaltime / visits : 0,
  };
}

// Umami Cloud stats for a range. Returns null when UMAMI_API_KEY isn't set.
export async function getAnalytics(range: RangeKey): Promise<AnalyticsData | null> {
  const key = process.env.UMAMI_API_KEY;
  if (!key) return null;

  const now = Date.now();
  const days = RANGES[range].days;
  const window = { startAt: String(now - days * 86_400_000), endAt: String(now) };
  const metric = async (type: string, fallback?: string) => {
    let rows = await umami<{ x: string; y: number }[]>("/metrics", { ...window, type, limit: "8" }, key);
    if ((!rows || rows.length === 0) && fallback) {
      rows = await umami<{ x: string; y: number }[]>("/metrics", { ...window, type: fallback, limit: "8" }, key);
    }
    return (rows ?? []).filter((r) => r.x).map((r) => ({ label: r.x, value: r.y }));
  };

  type Stats = Record<"pageviews" | "visitors" | "visits" | "bounces" | "totaltime", Metric> & {
    comparison?: Record<string, number>;
  };
  const [stats, timeline, pages, referrers, countries, devices, browsers, active] = await Promise.all([
    umami<Stats>("/stats", window, key),
    umami<{ pageviews: { x: string; y: number }[]; sessions: { x: string; y: number }[] }>(
      "/pageviews",
      { ...window, unit: RANGES[range].unit, timezone: site.location.timeZone },
      key,
    ),
    // newer API versions call it "path", older ones "url"
    metric("path", "url"),
    metric("referrer"),
    metric("country"),
    metric("device"),
    metric("browser"),
    umami<{ visitors?: number; x?: number }>("/active", {}, key),
  ]);
  if (!stats) return null;

  const totals = totalsFrom(
    num(stats.pageviews),
    num(stats.visitors),
    num(stats.visits),
    num(stats.bounces),
    num(stats.totaltime),
  );
  const c = stats.comparison;
  const p = (k: keyof Stats) => (c ? c[k as string] : prevOf(stats[k] as Metric));
  const previous =
    p("pageviews") === undefined
      ? null
      : totalsFrom(p("pageviews") ?? 0, p("visitors") ?? 0, p("visits") ?? 0, p("bounces") ?? 0, p("totaltime") ?? 0);

  const sessions = new Map((timeline?.sessions ?? []).map((s) => [s.x, s.y]));
  const series = (timeline?.pageviews ?? []).map((point) => ({
    date: point.x,
    views: point.y,
    visitors: sessions.get(point.x) ?? 0,
  }));

  return {
    range,
    sample: false,
    totals,
    previous,
    series,
    pages,
    referrers,
    countries,
    devices,
    browsers,
    active: active ? (active.visitors ?? active.x ?? 0) : null,
  };
}

// Clearly labelled placeholder numbers, used only in local development without a key,
// so the page can be designed before analytics are connected.
export function sampleAnalytics(range: RangeKey): AnalyticsData {
  const { days, unit } = RANGES[range];
  const points = unit === "hour" ? 24 : days;
  const step = unit === "hour" ? 3_600_000 : 86_400_000;
  const end = Date.UTC(2026, 9, 22);
  const series = Array.from({ length: points }, (_, i) => {
    const wave = Math.sin(i / 2.3) * 0.35 + Math.sin(i / 7) * 0.25 + 1;
    const views = Math.round(18 * wave + (i % 6 === 0 ? 14 : 0));
    return {
      date: new Date(end - (points - 1 - i) * step).toISOString(),
      views,
      visitors: Math.round(views * 0.62),
    };
  });
  const views = series.reduce((sum, d) => sum + d.views, 0);
  const visitors = series.reduce((sum, d) => sum + d.visitors, 0);
  return {
    range,
    sample: true,
    totals: { views, visitors, visits: Math.round(visitors * 1.2), bounceRate: 0.41, avgSeconds: 96 },
    previous: {
      views: Math.round(views * 0.82),
      visitors: Math.round(visitors * 0.88),
      visits: Math.round(visitors * 1.2 * 0.85),
      bounceRate: 0.46,
      avgSeconds: 81,
    },
    series,
    pages: [
      { label: "/", value: Math.round(views * 0.46) },
      { label: "/blog/designing-this-portfolio", value: Math.round(views * 0.18) },
      { label: "/works", value: Math.round(views * 0.12) },
      { label: "/works/kivo", value: Math.round(views * 0.09) },
      { label: "/resume", value: Math.round(views * 0.07) },
    ],
    referrers: [
      { label: "x.com", value: Math.round(visitors * 0.34) },
      { label: "github.com", value: Math.round(visitors * 0.22) },
      { label: "google.com", value: Math.round(visitors * 0.16) },
      { label: "linkedin.com", value: Math.round(visitors * 0.1) },
    ],
    countries: [
      { label: "IN", value: Math.round(visitors * 0.58) },
      { label: "US", value: Math.round(visitors * 0.17) },
      { label: "GB", value: Math.round(visitors * 0.07) },
      { label: "DE", value: Math.round(visitors * 0.05) },
      { label: "SG", value: Math.round(visitors * 0.04) },
    ],
    devices: [
      { label: "desktop", value: Math.round(visitors * 0.56) },
      { label: "mobile", value: Math.round(visitors * 0.4) },
      { label: "tablet", value: Math.round(visitors * 0.04) },
    ],
    browsers: [
      { label: "Chrome", value: Math.round(visitors * 0.52) },
      { label: "Safari", value: Math.round(visitors * 0.31) },
      { label: "Firefox", value: Math.round(visitors * 0.09) },
      { label: "Edge", value: Math.round(visitors * 0.08) },
    ],
    active: 2,
  };
}
