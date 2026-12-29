"use client";

import { useEffect, useRef, useState } from "react";

type Section = { id: string; label: string };
const RING = 2 * Math.PI * 6;

export function SectionPill({ title }: { title: string }) {
  const root = useRef<HTMLDivElement>(null);
  const now = useRef<HTMLButtonElement>(null);
  const [sections, setSections] = useState<Section[]>([]);
  const [current, setCurrent] = useState(0);
  const [progress, setProgress] = useState(0);
  const [show, setShow] = useState(false);
  const [open, setOpen] = useState(false);
  const [width, setWidth] = useState<number>();

  useEffect(() => {
    const heads = [...document.querySelectorAll<HTMLElement>("[data-section]")];
    setSections([{ id: "top", label: title }, ...heads.map((h) => ({ id: h.id, label: h.textContent ?? "" }))]);
    let frame = 0;
    const read = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      setProgress(max > 0 ? Math.min(1, scrollY / max) : 0);
      // Step aside for the footer.
      const foot = document.querySelector(".foot")?.getBoundingClientRect().top ?? Infinity;
      const on = scrollY > 140 && foot > innerHeight - 40;
      setShow(on);
      if (!on) setOpen(false);
      const passed = heads.filter((h) => h.getBoundingClientRect().top < innerHeight * 0.4).length;
      setCurrent(max - scrollY < 4 ? heads.length : passed);
    };
    const queue = () => { frame ||= requestAnimationFrame(read); };
    read();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
    };
  }, [title]);

  useEffect(() => {
    if (!now.current) return;
    setWidth(open ? Math.max(220, now.current.offsetWidth) : now.current.offsetWidth);
  }, [open, current, sections]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); now.current?.focus(); } };
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    addEventListener("keydown", key);
    addEventListener("pointerdown", away);
    return () => { removeEventListener("keydown", key); removeEventListener("pointerdown", away); };
  }, [open]);

  if (sections.length < 3) return null;
  const go = (id: string) => {
    setOpen(false);
    if (id === "top") scrollTo({ top: 0 });
    else document.getElementById(id)?.scrollIntoView();
  };

  return (
    <nav ref={root} className="pill" aria-label="Sections" data-show={show || undefined} data-open={open || undefined} inert={!show} style={{ width }}>
      <div className="pill-list">
        <ol>
          {sections.map((s, i) => (
            <li key={s.id}>
              <button type="button" onClick={() => go(s.id)} aria-current={i === current || undefined}>
                {s.label}
                {i === current && <span aria-hidden>✓</span>}
              </button>
            </li>
          ))}
        </ol>
      </div>
      <button ref={now} type="button" className="pill-now" aria-expanded={open} onClick={() => setOpen(!open)}>
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none" strokeWidth="1.8" aria-hidden>
          <circle cx="7.5" cy="7.5" r="6" />
          <circle cx="7.5" cy="7.5" r="6" strokeLinecap="round" strokeDasharray={RING} strokeDashoffset={RING * (1 - Math.max(progress, 0.02))} />
        </svg>
        <span key={current}>{sections[current]?.label}</span>
      </button>
    </nav>
  );
}
