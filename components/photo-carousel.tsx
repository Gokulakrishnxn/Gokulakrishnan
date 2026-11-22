"use client";

import { useState } from "react";
import Image from "next/image";

// width/height are the files' real pixel sizes, so each photo keeps its own shape
const photos = [
  { src: "/photos/google.webp", alt: "Gokulakrishnan in front of the Google sign at a Google office", width: 1126, height: 2000 },
  { src: "/photos/graduation.webp", alt: "Gokulakrishnan in a graduation gown, holding his cap", width: 900, height: 1600 },
  { src: "/photos/convocation-mirror.jpg", alt: "A mirror selfie with friends in convocation gowns and sashes", width: 1125, height: 1500 },
  { src: "/photos/coding.webp", alt: "A laptop with code open beside an iced coffee", width: 736, height: 981 },
  { src: "/photos/sunset.webp", alt: "Gokulakrishnan on the rocks by a stream at sunset", width: 720, height: 1278 },
  { src: "/photos/snow-valley.jpg", alt: "Lying back in the snow in a mountain valley under a clear blue sky", width: 784, height: 1184 },
  { src: "/photos/class-selfie.webp", alt: "A class selfie with friends in signed white shirts", width: 1350, height: 899 },
  { src: "/photos/friends.jpg", alt: "Five friends sitting together, smiling, one giving a thumbs up", width: 1688, height: 2000 },
  { src: "/photos/campus.webp", alt: "A selfie with friends on campus", width: 720, height: 1200 },
];

// tall phone photos (9:16) read as slivers at a shared height, so show them no narrower
// than 2:3 and let object-cover trim a little from the top and bottom
const MIN_RATIO = 2 / 3;

// seconds for one full loop; higher is slower
const LOOP_SECONDS = 60;

/**
 * Auto-scrolling strip of photos, moving right to left. Every photo has the same height
 * and its own width. Pauses on hover or focus; with reduced motion it becomes a plain
 * horizontal scroller.
 */
export function PhotoCarousel() {
  // two copies of the set so the loop has no seam
  const loop = [...photos, ...photos];
  // stop while the pointer is over the strip (or it has keyboard focus)
  const [paused, setPaused] = useState(false);

  return (
    <div
      className="carousel -mx-4 overflow-hidden px-4 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]"
      aria-label="Photos"
      role="region"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <ul
        style={{ animationDuration: `${LOOP_SECONDS}s`, animationPlayState: paused ? "paused" : "running" }}
        className="carousel-track flex w-max gap-3"
      >
        {loop.map((p, i) => {
          const copy = i >= photos.length;
          return (
            <li key={i} aria-hidden={copy || undefined} className="shrink-0">
              <figure
                className="group relative m-0 h-[200px] overflow-hidden rounded-xl border border-border bg-muted select-none [-webkit-touch-callout:none] sm:h-[220px]"
                style={{ aspectRatio: Math.max(p.width / p.height, MIN_RATIO) }}
              >
                <Image
                  src={p.src}
                  alt={copy ? "" : p.alt}
                  fill
                  // tallest strip is 220px; the widest photo (3:2) is ~330px wide there
                  sizes="(max-width: 640px) 300px, 330px"
                  // all eager: lazy images inside a sideways-moving strip can arrive blank
                  loading="eager"
                  draggable={false}
                  className="pointer-events-none object-cover transition-transform duration-500 ease-[var(--ease-smooth-out)] group-hover:scale-[1.04]"
                />
                {/* A clear layer over the photo: right-click, long-press and drag hit this
                    instead of the image, so there's no "Save image" option. It deters casual
                    saving only; screenshots and dev tools can't be blocked. */}
                <span aria-hidden className="absolute inset-0" />
              </figure>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
