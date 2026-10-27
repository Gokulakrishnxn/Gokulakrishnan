"use client";

import { useEffect, useRef, useState } from "react";
import type { Listening, Track } from "@/lib/spotify";

// Spotify's embed controller: plays in the page, and tells us when it's playing
type Controller = {
  loadUri: (uri: string) => void;
  play: () => void;
  destroy: () => void;
  addListener: (event: "playback_update" | "ready", cb: (e: { data: { isPaused: boolean } }) => void) => void;
};
type IFrameAPI = {
  createController: (el: HTMLElement, options: { uri: string; width: string; height: number }, cb: (c: Controller) => void) => void;
};

let apiPromise: Promise<IFrameAPI> | null = null;
function loadSpotify() {
  apiPromise ??= new Promise((resolve) => {
    (window as unknown as { onSpotifyIframeApiReady: (api: IFrameAPI) => void }).onSpotifyIframeApiReady = resolve;
    const script = document.createElement("script");
    script.src = "https://open.spotify.com/embed/iframe-api/v1";
    script.async = true;
    document.body.appendChild(script);
  });
  return apiPromise;
}

export function MusicPanel({ open, onPlaying, onClose }: { open: boolean; onPlaying: (playing: boolean) => void; onClose: () => void }) {
  const [data, setData] = useState<Listening | null>(null);
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState<Track | null>(null);
  const [playing, setPlaying] = useState(false);
  const holder = useRef<HTMLDivElement>(null);
  const controller = useRef<Controller | null>(null);
  const onPlayingRef = useRef(onPlaying);
  useEffect(() => {
    onPlayingRef.current = onPlaying;
  });

  // what I'm listening to, refreshed every 30 seconds
  useEffect(() => {
    let alive = true;
    const load = () =>
      fetch("/api/spotify/now-playing")
        .then((r) => r.json() as Promise<Listening>)
        .then((d) => alive && setData(d))
        .catch(() => alive && setFailed(true));
    load();
    const id = window.setInterval(load, 30_000);
    return () => {
      alive = false;
      window.clearInterval(id);
    };
  }, []);

  const track = selected ?? data?.current ?? data?.favorites[0] ?? null;

  // one embedded player; later picks just load into it
  useEffect(() => {
    if (!track || !holder.current) return;
    const uri = `spotify:track:${track.id}`;
    if (controller.current) {
      controller.current.loadUri(uri);
      return;
    }
    let cancelled = false;
    const el = document.createElement("div");
    holder.current.appendChild(el);
    loadSpotify().then((api) =>
      api.createController(el, { uri, width: "100%", height: 80 }, (c) => {
        if (cancelled) return c.destroy();
        controller.current = c;
        c.addListener("playback_update", (e) => {
          const on = !e.data.isPaused;
          setPlaying(on);
          onPlayingRef.current(on);
        });
      }),
    );
    return () => {
      cancelled = true;
    };
  }, [track]);

  useEffect(
    () => () => {
      controller.current?.destroy();
      onPlayingRef.current(false);
    },
    [],
  );

  const pick = (t: Track) => {
    setSelected(t);
    if (controller.current) {
      controller.current.loadUri(`spotify:track:${t.id}`);
      controller.current.play();
    }
  };

  const label = !data
    ? failed
      ? "Spotify is unreachable right now"
      : "Tuning in…"
    : !data.configured
      ? "Spotify isn't connected yet"
      : selected
        ? "On repeat lately"
        : data.isPlaying
          ? "Playing right now on my Spotify"
          : "Last played on my Spotify";

  return (
    <div
      className={
        open
          ? "pg-card absolute bottom-6 left-1/2 w-[min(25rem,calc(100%-2rem))] -translate-x-1/2 border border-white/15 bg-black/65 p-4 backdrop-blur-md max-sm:top-28 max-sm:bottom-auto"
          : "absolute top-16 right-4 w-[min(17rem,calc(100%-2rem))] border border-white/15 bg-black/60 p-2 backdrop-blur-md sm:top-20 sm:right-6"
      }
    >
      <div className="flex items-center gap-2">
        <span className={`size-2 rounded-full ${data?.isPlaying || playing ? "animate-pulse bg-[#1ed760]" : "bg-white/40"}`} />
        <p className="flex-1 truncate text-white/70">{open ? `Music zone · ${label}` : track ? `${track.title} · ${track.artists}` : "Music"}</p>
        {!open && (
          <button type="button" onClick={onClose} aria-label="Stop the music" className="px-1.5 text-white/60 hover:text-white">
            ×
          </button>
        )}
      </div>

      {open && data && !data.configured && (
        <p className="mt-3 font-sans text-[12px] leading-snug text-white/70 normal-case tracking-normal">
          The stage is set. Once my Spotify is connected, you&apos;ll hear what I&apos;m playing right now and my favourites.
        </p>
      )}

      {/* the Spotify player itself stays mounted so music keeps going when you walk away */}
      <div ref={holder} className={open ? "mt-3 overflow-hidden rounded-xl" : "mt-2 overflow-hidden rounded-lg"} />

      {open && data && data.favorites.length > 0 && (
        <div className="mt-3">
          <p className="text-white/50">My favourites right now</p>
          <ul className="mt-2 grid grid-cols-2 gap-1.5">
            {data.favorites.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => pick(t)}
                  className={`flex w-full items-center gap-2 p-1 text-left transition-colors hover:bg-white/10 ${track?.id === t.id ? "bg-white/10" : ""}`}
                >
                  {t.image && (
                    // eslint-disable-next-line @next/next/no-img-element -- Spotify's CDN, tiny covers
                    <img src={t.image} alt="" width={28} height={28} className="size-7 shrink-0 object-cover" />
                  )}
                  <span className="min-w-0 font-sans normal-case tracking-normal">
                    <span className="block truncate text-[11px] text-white">{t.title}</span>
                    <span className="block truncate text-[10px] text-white/55">{t.artists}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
