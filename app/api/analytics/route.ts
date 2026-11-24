import { RANGES, getAnalytics, type Range } from "@/lib/umami";

// Public, read-only, aggregate-only. Safe by construction:
// - GET only; the range is checked against a fixed list, nothing else is read from the request
// - the Umami API key never leaves the server and no visitor-level data is returned
// - responses are cached at the edge for 5 minutes, so traffic here can't hammer Umami
const headers = {
  "cache-control": "public, s-maxage=300, stale-while-revalidate=600",
  "x-content-type-options": "nosniff",
};

export async function GET(req: Request) {
  const value = new URL(req.url).searchParams.get("range") ?? "30d";
  if (!Object.hasOwn(RANGES, value)) {
    return Response.json({ error: "Unknown range" }, { status: 400 });
  }
  const data = await getAnalytics(value as Range);
  if (!data) {
    // not configured or Umami down: the panel shows a friendly message, nothing is cached
    return Response.json({ error: "Analytics unavailable" }, { status: 503, headers: { "cache-control": "no-store" } });
  }
  return Response.json(data, { headers });
}
