import { getAnalytics, isRange, sampleAnalytics } from "@/lib/analytics";

export async function GET(req: Request) {
  const range = new URL(req.url).searchParams.get("range");
  if (!isRange(range)) return Response.json({ error: "Unknown range" }, { status: 400 });

  const data = await getAnalytics(range);
  if (data) return Response.json(data);
  // sample numbers only while developing locally; production says it isn't connected
  if (process.env.NODE_ENV === "development") return Response.json(sampleAnalytics(range));
  return Response.json({ error: "not-connected" }, { status: 503 });
}
