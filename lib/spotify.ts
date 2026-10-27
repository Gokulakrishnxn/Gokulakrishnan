// What I'm listening to on Spotify, for the playground's music zone.
// Server only: the refresh token never leaves the server.

export type Track = {
  id: string;
  title: string;
  artists: string;
  album: string;
  image: string | null;
  url: string;
};

export type Listening = {
  configured: boolean;
  isPlaying: boolean;
  current: Track | null;
  favorites: Track[];
};

const clientId = process.env.SPOTIFY_CLIENT_ID;
const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN;

export const spotifyConfigured = Boolean(clientId && clientSecret && refreshToken);
export const SPOTIFY_SCOPES = "user-read-currently-playing user-read-recently-played user-top-read";

export const basicAuth = () => `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`;

let cached: { token: string; expires: number } | null = null;

async function accessToken() {
  if (cached && cached.expires > Date.now() + 30_000) return cached.token;
  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: { Authorization: basicAuth(), "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: refreshToken! }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Spotify token ${res.status}`);
  const data = (await res.json()) as { access_token: string; expires_in: number };
  cached = { token: data.access_token, expires: Date.now() + data.expires_in * 1000 };
  return cached.token;
}

type ApiTrack = {
  id: string;
  name: string;
  type?: string;
  artists: { name: string }[];
  album: { name: string; images: { url: string; width: number }[] };
  external_urls: { spotify: string };
};

function toTrack(t: ApiTrack): Track {
  // the 300px cover is plenty for the card
  const images = [...t.album.images].sort((a, b) => Math.abs(a.width - 300) - Math.abs(b.width - 300));
  return {
    id: t.id,
    title: t.name,
    artists: t.artists.map((a) => a.name).join(", "),
    album: t.album.name,
    image: images[0]?.url ?? null,
    url: t.external_urls.spotify,
  };
}

async function api<T>(path: string, token: string): Promise<T | null> {
  const res = await fetch(`https://api.spotify.com/v1${path}`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
  if (res.status === 204 || !res.ok) return null;
  return (await res.json()) as T;
}

export async function getListening(): Promise<Listening> {
  if (!spotifyConfigured) return { configured: false, isPlaying: false, current: null, favorites: [] };
  const token = await accessToken();
  const [now, recent, top] = await Promise.all([
    api<{ is_playing: boolean; item: ApiTrack | null }>("/me/player/currently-playing", token),
    api<{ items: { track: ApiTrack }[] }>("/me/player/recently-played?limit=1", token),
    api<{ items: ApiTrack[] }>("/me/top/tracks?time_range=short_term&limit=6", token),
  ]);
  // podcasts and ads come through as non-track items; fall back to the last song
  const playing = now?.item && (now.item.type ?? "track") === "track" ? now.item : null;
  const last = recent?.items[0]?.track ?? null;
  return {
    configured: true,
    isPlaying: Boolean(playing && now?.is_playing),
    current: playing ? toTrack(playing) : last ? toTrack(last) : null,
    favorites: (top?.items ?? []).map(toTrack),
  };
}
