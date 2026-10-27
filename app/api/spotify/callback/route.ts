import { connection } from "next/server";
import { basicAuth } from "@/lib/spotify";

const page = (body: string) =>
  new Response(
    `<!doctype html><meta charset="utf-8"><title>Spotify</title><body style="font:15px/1.6 system-ui;max-width:40rem;margin:4rem auto;padding:0 1rem">${body}</body>`,
    { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
  );

// Local only. Swaps the approval code for a refresh token and shows it once.
export async function GET(req: Request) {
  await connection();
  if (process.env.NODE_ENV !== "development") return new Response("Not found", { status: 404 });
  const url = new URL(req.url);
  const cookie = req.headers.get("cookie") ?? "";
  const state = /(?:^|;\s*)spotify_state=([^;]+)/.exec(cookie)?.[1];
  const code = url.searchParams.get("code");
  if (!code || !state || state !== url.searchParams.get("state")) return page("<h1>That didn't work</h1><p>Start again from /api/spotify/login.</p>");

  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: { Authorization: basicAuth(), "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: new URL("/api/spotify/callback", req.url).toString() }),
    cache: "no-store",
  });
  if (!res.ok) return page(`<h1>Spotify said no (${res.status})</h1><p>Check the client ID, secret and redirect URI.</p>`);
  const { refresh_token } = (await res.json()) as { refresh_token: string };
  return page(
    `<h1>Connected</h1><p>Add this to <code>.env.local</code> and to Vercel as <code>SPOTIFY_REFRESH_TOKEN</code>, then restart the dev server:</p><pre style="white-space:pre-wrap;word-break:break-all;background:#f3f3f3;padding:1rem;border-radius:8px">${refresh_token}</pre><p>Keep it private. It only allows reading what you listen to.</p>`,
  );
}
