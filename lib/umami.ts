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
    if (!res.ok) return null;
    const data = (await res.json()) as { pageviews?: Metric };
    return read(data.pageviews);
  } catch {
    return null;
  }
}
