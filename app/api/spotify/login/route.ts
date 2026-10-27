import { connection } from "next/server";
import { SPOTIFY_SCOPES } from "@/lib/spotify";

// One-time setup, local only: sends you to Spotify to approve access,
// then /api/spotify/callback shows the refresh token to save as SPOTIFY_REFRESH_TOKEN.
export async function GET(req: Request) {
  await connection();
  if (process.env.NODE_ENV !== "development" || !process.env.SPOTIFY_CLIENT_ID) return new Response("Not found", { status: 404 });
  const state = crypto.randomUUID();
  const url = new URL("https://accounts.spotify.com/authorize");
  url.search = new URLSearchParams({
    client_id: process.env.SPOTIFY_CLIENT_ID,
    response_type: "code",
    redirect_uri: new URL("/api/spotify/callback", req.url).toString(),
    scope: SPOTIFY_SCOPES,
    state,
  }).toString();
  return new Response(null, {
    status: 302,
    headers: { Location: url.toString(), "Set-Cookie": `spotify_state=${state}; Path=/api/spotify; HttpOnly; SameSite=Lax; Max-Age=600` },
  });
}
