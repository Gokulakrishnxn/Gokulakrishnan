import { site } from "@/lib/site";

const API = "https://api.umami.is/v1";

type Metric = number | { value: number };

const read = (metric: Metric | undefined) =>
  typeof metric === "number" ? metric : (metric?.value ?? 0);

// All-time unique visitors from Umami Cloud. Needs UMAMI_API_KEY (Umami → Settings → API keys).
// Cached for five minutes so the footer doesn't hit the API on every page view.
export async function getUmamiVisitors(): Promise<number | null> {
  const key = process.env.UMAMI_API_KEY;
  if (!key) return null;

  const params = new URLSearchParams({
    startAt: String(Date.UTC(2024, 0, 1)),
    endAt: String(Date.now()),
  });
  try {
    const res = await fetch(`${API}/websites/${site.umamiWebsiteId}/stats?${params}`, {
      headers: { "x-umami-api-key": key, accept: "application/json" },
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { visitors?: Metric };
    return read(data.visitors);
  } catch {
    return null;
  }
}
