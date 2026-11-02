"use client";

import { useState } from "react";

// Shows the thumbnail with a play button; the player (and YouTube's scripts) only load on click.
// The privacy-enhanced domain sets no cookies until the video plays.
export function YouTubeEmbed({ id, start, title = "YouTube video" }: { id: string; start?: number; title?: string }) {
  const [playing, setPlaying] = useState(false);
  const params = new URLSearchParams({ autoplay: "1", rel: "0", ...(start ? { start: String(start) } : {}) });

  return (
    <div className="youtube-embed relative isolate aspect-video overflow-hidden rounded-2xl border border-border bg-black">
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?${params}`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 size-full rounded-2xl"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Play ${title}`}
          className="group absolute inset-0 size-full cursor-pointer"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- a remote thumbnail with a known 16:9 box */}
          <img
            src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
            alt=""
            loading="lazy"
            decoding="async"
            className="size-full object-cover opacity-90 transition-opacity duration-200 group-hover:opacity-100"
          />
          <span
            aria-hidden
            className="absolute top-1/2 left-1/2 flex h-12 w-[4.25rem] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-2xl bg-black/75 transition-[background-color,transform] duration-200 group-hover:scale-105 group-hover:bg-[#ff0033]"
          >
            <svg viewBox="0 0 24 24" className="ml-0.5 size-6 fill-white">
              <path d="M8 5.5v13l10.5-6.5z" />
            </svg>
          </span>
        </button>
      )}
    </div>
  );
}
