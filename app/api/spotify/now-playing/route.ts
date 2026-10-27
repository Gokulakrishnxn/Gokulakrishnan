import { connection } from "next/server";
import { getListening } from "@/lib/spotify";

export async function GET() {
  await connection();
  try {
    const listening = await getListening();
    // a short shared cache keeps visitors from hitting Spotify on every request
    return Response.json(listening, { headers: { "Cache-Control": "public, s-maxage=20, stale-while-revalidate=40" } });
  } catch {
    return Response.json({ configured: true, isPlaying: false, current: null, favorites: [] }, { status: 502 });
  }
}
