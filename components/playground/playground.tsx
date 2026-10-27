"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Playground as Engine, PlaygroundInput } from "@/lib/playground/engine";
import { stations, type Station } from "@/lib/playground/stations";
import { MusicPanel } from "./music-panel";

type Phase = "loading" | "ready" | "playing" | "error";

const noop = () => () => {};
const coarseQuery = "(pointer: coarse)";
const subscribeCoarse = (cb: () => void) => {
  const mq = window.matchMedia(coarseQuery);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

export function Playground() {
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const touch = useSyncExternalStore(subscribeCoarse, () => window.matchMedia(coarseQuery).matches, () => false);
  return mounted ? createPortal(<World touch={touch} />, document.body) : null;
}

function World({ touch }: { touch: boolean }) {
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const inputRef = useRef<PlaygroundInput>({ moveX: 0, moveZ: 0, jump: false });
  const coordsRef = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const [near, setNear] = useState<Station | null>(null);
  const healthRef = useRef<HTMLSpanElement>(null);
  const [hits, setHits] = useState(0);
  const [knockedOut, setKnockedOut] = useState(false);
  const [zone, setZone] = useState<"music" | null>(null);
  // once you've stepped into the music zone the player stays, shrunk, until you close it
  const [musicOn, setMusicOn] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    let cancelled = false;

    const open = (station: Station) => {
      if (station.external) window.open(station.href, "_blank", "noopener,noreferrer");
      else router.push(station.href);
    };

    import("@/lib/playground/engine")
      .then(({ createPlayground }) => {
        if (cancelled) return;
        // let the loading screen paint before the world is generated
        requestAnimationFrame(() => {
          if (cancelled) return;
          try {
            engineRef.current = createPlayground({
              canvas,
              stations,
              input: inputRef.current,
              reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
              lowPower: window.matchMedia(coarseQuery).matches || navigator.hardwareConcurrency <= 4,
              onNear: setNear,
              onOpen: open,
              onCoords: (x, y, z) => {
                const f = (n: number) => `${n < 0 ? "-" : "+"}${String(Math.abs(Math.round(n))).padStart(3, "0")}`;
                if (coordsRef.current) coordsRef.current.textContent = `X ${f(x)}  Y ${f(y)}  Z ${f(z)}`;
              },
              // the bar is written directly; only a hit re-renders, to replay the red flash
              onHealth: (health, hit) => {
                const bar = healthRef.current;
                if (bar) {
                  bar.style.width = `${health}%`;
                  bar.style.background = health > 60 ? "#e5e7eb" : health > 30 ? "#f59e0b" : "#ef4444";
                }
                if (hit) setHits((n) => n + 1);
              },
              onKnockout: setKnockedOut,
              onZone: (z) => {
                setZone(z);
                if (z === "music") setMusicOn(true);
              },
            });
            setPhase("ready");
          } catch {
            setPhase("error");
          }
        });
      })
      .catch(() => !cancelled && setPhase("error"));

    return () => {
      cancelled = true;
      document.body.style.overflow = overflow;
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, [router]);

  const enter = () => {
    engineRef.current?.start();
    setPhase("playing");
  };

  return (
    <div className="fixed inset-0 z-[100] overflow-hidden bg-[#070a1a] font-mono text-[11px] tracking-[0.08em] text-white uppercase select-none">
      <canvas
        ref={canvasRef}
        tabIndex={-1}
        aria-label="A 3D night city with a poster for each thing I've built and my name on an LED wall"
        className="absolute inset-0 size-full touch-none outline-none"
      />

      {/* top bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-4 sm:p-6">
        <div className="pointer-events-auto flex items-center gap-3">
          <Link href="/" className="pg-chip hover:bg-white/15">
            ← Exit
          </Link>
          <span className="hidden text-white/60 lg:inline">Gokulakrishnan / Playground</span>
        </div>
        {phase === "playing" && (
          <div className="absolute top-4 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1.5 max-sm:top-16 sm:top-6">
            <span className="text-white/60">Health</span>
            <span className="block h-1.5 w-36 overflow-hidden bg-white/15 sm:w-48">
              <span ref={healthRef} className="block h-full w-full bg-[#e5e7eb] transition-[width] duration-300" />
            </span>
          </div>
        )}
        {phase === "playing" && (
          <span ref={coordsRef} className="pg-chip tabular-nums text-white/70">
            X +000  Y +000  Z +084
          </span>
        )}
      </div>

      {/* intro */}
      {phase !== "playing" && (
        <div className="pg-intro absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-[#070a1a]/30 via-[#070a1a]/55 to-[#070a1a]/85 px-6 text-center">
          <p className="text-white/55">Playground · v1</p>
          <h1 className="pg-name mt-4 text-[clamp(1.5rem,7vw,4.5rem)] leading-none font-semibold tracking-[0.12em]">
            Gokulakrishnan
          </h1>
          <p className="mt-5 max-w-sm text-[12px] leading-relaxed tracking-[0.04em] text-white/70 normal-case">
            A small city of things I build. Every poster says why it matters. Walk up to one to open it.
          </p>
          {phase === "error" ? (
            <p className="mt-8 text-white/70 normal-case">
              Your browser couldn&apos;t start 3D. Here&apos;s everything as a list instead.
            </p>
          ) : (
            <button
              type="button"
              onClick={enter}
              disabled={phase !== "ready"}
              className="pg-enter mt-9 inline-flex h-11 items-center gap-3 border border-white/30 px-6 transition-colors duration-150 hover:bg-white hover:text-black disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-white"
            >
              {phase === "ready" ? "Enter the city" : "Building the city…"}
            </button>
          )}
          <nav aria-label="Everything in the playground" className={phase === "error" ? "mt-6" : "sr-only"}>
            <ul className="flex max-w-md flex-wrap justify-center gap-2">
              {stations.map((s) => (
                <li key={s.id}>
                  <a
                    href={s.href}
                    {...(s.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="pg-chip hover:bg-white/15"
                  >
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      )}

      {/* controls hint */}
      {phase === "playing" && !touch && (
        <div className="pointer-events-none absolute bottom-6 left-6 hidden flex-col gap-1.5 text-white/60 md:flex">
          {[
            ["WASD", "Move"],
            ["Space", "Jump"],
            ["Shift", "Run"],
            ["Drag", "Look"],
            ["E", "Open"],
          ].map(([k, v]) => (
            <span key={k} className="flex items-center gap-2">
              <kbd className="pg-key">{k}</kbd>
              {v}
            </span>
          ))}
        </div>
      )}

      {/* the beacon you're standing at */}
      {phase === "playing" && near && (
        <div
          key={near.id}
          className="pg-card absolute bottom-6 left-1/2 flex w-[min(28rem,calc(100%-2rem))] -translate-x-1/2 items-center gap-4 border border-white/15 bg-black/55 p-4 backdrop-blur-md max-sm:bottom-40"
        >
          <span className="mt-1 size-2.5 shrink-0 self-start" style={{ background: near.color, boxShadow: `0 0 12px ${near.color}` }} />
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-semibold">
              {near.title} <span className="font-normal text-white/50">· {near.note}</span>
            </p>
            <p className="mt-1.5 line-clamp-3 font-sans text-[12px] leading-snug text-white/70 normal-case tracking-normal">{near.why}</p>
          </div>
          <button
            type="button"
            onClick={() => engineRef.current?.openNearest()}
            className="inline-flex h-9 shrink-0 items-center gap-2 bg-white px-3 text-black transition-opacity hover:opacity-85"
          >
            {!touch && <kbd className="opacity-50">E</kbd>}
            Open {near.external ? "↗" : "→"}
          </button>
        </div>
      )}

      {phase === "playing" && musicOn && (
        <MusicPanel open={zone === "music"} onPlaying={(on) => engineRef.current?.setMusic(on)} onClose={() => setMusicOn(false)} />
      )}

      {/* hit by a car */}
      {hits > 0 && <div key={hits} className="pg-hurt pointer-events-none absolute inset-0" aria-hidden />}
      {knockedOut && (
        <div className="pg-ko pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#3a0006]/45 text-center">
          <p className="text-[clamp(1.25rem,5vw,2.25rem)] font-semibold tracking-[0.14em]">Wasted</p>
          <p className="mt-3 text-white/75 normal-case tracking-[0.04em]">You got hit by a car. Look both ways. Respawning…</p>
        </div>
      )}

      {phase === "playing" && touch && <TouchControls inputRef={inputRef} />}
    </div>
  );
}

function TouchControls({ inputRef }: { inputRef: React.RefObject<PlaygroundInput> }) {
  const knobRef = useRef<HTMLSpanElement>(null);
  const origin = useRef({ x: 0, y: 0 });
  const RADIUS = 44;

  const move = (e: React.PointerEvent) => {
    let dx = e.clientX - origin.current.x;
    let dy = e.clientY - origin.current.y;
    const len = Math.hypot(dx, dy);
    if (len > RADIUS) {
      dx = (dx / len) * RADIUS;
      dy = (dy / len) * RADIUS;
    }
    inputRef.current.moveX = dx / RADIUS;
    inputRef.current.moveZ = dy / RADIUS;
    if (knobRef.current) knobRef.current.style.transform = `translate(${dx}px, ${dy}px)`;
  };
  const end = () => {
    inputRef.current.moveX = 0;
    inputRef.current.moveZ = 0;
    if (knobRef.current) knobRef.current.style.transform = "";
  };

  return (
    <>
      <div
        className="absolute bottom-8 left-6 flex size-28 touch-none items-center justify-center rounded-full border border-white/20 bg-white/5 backdrop-blur-sm"
        onPointerDown={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          origin.current = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
          e.currentTarget.setPointerCapture(e.pointerId);
          move(e);
        }}
        onPointerMove={(e) => e.buttons && move(e)}
        onPointerUp={end}
        onPointerCancel={end}
        aria-label="Move"
      >
        <span ref={knobRef} className="size-12 rounded-full bg-white/70 transition-transform duration-75" />
      </div>
      <button
        type="button"
        aria-label="Jump"
        className="absolute right-6 bottom-10 flex size-20 touch-none items-center justify-center rounded-full border border-white/25 bg-white/10 backdrop-blur-sm active:bg-white/25"
        onPointerDown={() => (inputRef.current.jump = true)}
        onPointerUp={() => (inputRef.current.jump = false)}
        onPointerCancel={() => (inputRef.current.jump = false)}
        onPointerLeave={() => (inputRef.current.jump = false)}
      >
        Jump
      </button>
    </>
  );
}
