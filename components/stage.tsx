"use client";

import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

const Ctx = createContext({ live: false, reduced: false });

type StageProps = { w: number; h: number; label: string; className?: string; interactive?: boolean; children: ReactNode };

/** A small theatre: drawn at a fixed size, scaled to fit, and only playing while it is on screen. */
export function Stage({ w, h, label, className = "", interactive, children }: StageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const m = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(m.matches);
    sync();
    m.addEventListener("change", sync);
    const io = new IntersectionObserver((news) => setLive(news.at(-1)!.isIntersecting), { threshold: 0.15 });
    io.observe(ref.current!);
    return () => { io.disconnect(); m.removeEventListener("change", sync); };
  }, []);

  return (
    <div ref={ref} className={`stage ${className}`} role={interactive ? "group" : "img"} aria-label={label} data-live={live || undefined} style={{ "--w": w, "--h": h } as CSSProperties}>
      <div className="stage-in" aria-hidden={!interactive || undefined}>
        <Ctx.Provider value={{ live, reduced }}>{children}</Ctx.Provider>
      </div>
    </div>
  );
}

/** Steps through a script of beats, each lasting the given milliseconds. Holds `rest` when motion is reduced. */
export function useBeats(ms: number[], rest: number, paused = false) {
  const { live, reduced } = useContext(Ctx);
  const [beat, setBeat] = useState(0);
  useEffect(() => {
    if (reduced) { setBeat(rest); return; }
    if (!live || paused) return;
    const t = setTimeout(() => setBeat((b) => (b + 1) % ms.length), ms[beat]);
    return () => clearTimeout(t);
    // The script never changes after mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat, live, reduced, paused, rest]);
  return beat;
}

/** Text that types itself. The layout never moves because every letter is already there. */
export function Typed({ children, on, speed = 28 }: { children: string; on: boolean; speed?: number }) {
  return <span className="typed" data-on={on || undefined}>{[...children].map((c, i) => <span key={i} style={{ transitionDelay: on ? `${i * speed}ms` : "0ms" }}>{c}</span>)}</span>;
}

/** Digits that roll. Anything that isn't a digit stays put. */
export function Roll({ value }: { value: string }) {
  return (
    <span className="roll">
      {[...value].map((c, i) => /\d/.test(c)
        ? <span key={i} className="roll-col"><span style={{ transform: `translateY(${-10 * Number(c)}%)`, transitionDelay: `${i * 26}ms` }}>{[..."0123456789"].map((d) => <i key={d}>{d}</i>)}</span></span>
        : <span key={i}>{c}</span>)}
    </span>
  );
}

export function Cursor({ x, y, down, hidden }: { x: number; y: number; down?: boolean; hidden?: boolean }) {
  return (
    <svg className="cursor" width="24" height="26" viewBox="0 0 24 26" style={{ translate: `${x}px ${y}px`, scale: down ? ".84" : "1", opacity: hidden ? 0 : 1 }}>
      <path d="M4 2.500v18.200l4.700-4.300 3 6.900 3.300-1.400-3-6.800h6.500L4 2.500Z" fill="#111" stroke="#fff" strokeWidth="1.600" strokeLinejoin="round" />
    </svg>
  );
}

export const Key = ({ children, down, className = "" }: { children: ReactNode; down?: boolean; className?: string }) => <span className={`key ${className}`} data-down={down || undefined}>{children}</span>;

export const Wave = ({ n = 9, on }: { n?: number; on: boolean }) => <span className="wave" data-on={on || undefined}>{Array.from({ length: n }, (_, i) => <i key={i} style={{ animationDelay: `${-((i * 137) % 700)}ms`, "--p": (0.35 + 0.65 * Math.sin(((i + 0.7) / n) * Math.PI)).toFixed(2) } as CSSProperties} />)}</span>;

export const Bento = ({ layout, children, caption }: { layout: "a" | "b" | "c" | "d"; children: ReactNode; caption: string }) => <figure className="bento-wrap"><div className={`bento ${layout}`}>{children}</div><figcaption className="caption">{caption}</figcaption></figure>;
