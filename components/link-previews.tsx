"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { Preview } from "@/content/previews";

const W = 264, H = 226, GAP = 10, EDGE = 12;
type Spot = { id: string; x: number; y: number; from: string; glide: boolean };

/**
 * Hover a link marked `data-peek` and a card shows where it goes. There is one card:
 * move to the next link and it slides over instead of closing. Laptops only, since phones can't hover.
 */
export function LinkPreviews({ cards, className, children }: { cards: Record<string, Preview>; className?: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [spot, setSpot] = useState<Spot>();

  useEffect(() => {
    const el = root.current!;
    const laptop = matchMedia("(hover: hover) and (min-width: 840px)");
    let timer = 0, shown = false;
    const linkOf = (e: Event) => (e.target as Element).closest<HTMLElement>("[data-peek]");

    const show = (link: HTMLElement, pointerY?: number) => {
      // A link can break over two lines. Point at the piece under the cursor.
      const pieces = [...link.getClientRects()];
      const r = pieces.find((p) => pointerY !== undefined && pointerY >= p.top - 2 && pointerY <= p.bottom + 2) ?? pieces[0];
      const middle = r.left + r.width / 2;
      const x = Math.round(Math.min(Math.max(middle - W / 2, EDGE), document.documentElement.clientWidth - W - EDGE));
      const above = r.top - GAP - H >= EDGE;
      setSpot({ id: link.dataset.peek!, x, y: Math.round(above ? r.top - GAP - H : r.bottom + GAP), from: `${Math.round(middle - x)}px ${above ? "100%" : "0%"}`, glide: shown });
      setOpen(shown = true);
    };
    const hide = () => { clearTimeout(timer); setOpen(shown = false); };

    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !laptop.matches) return;
      setReady(true);
      const link = linkOf(e);
      if (!link) return;
      clearTimeout(timer);
      timer = window.setTimeout(() => show(link, e.clientY), shown ? 0 : 110);
    };
    const out = (e: PointerEvent) => { if (linkOf(e)) { clearTimeout(timer); timer = window.setTimeout(hide, 120); } };
    const focus = (e: FocusEvent) => {
      const link = linkOf(e);
      if (link && laptop.matches && link.matches(":focus-visible")) { setReady(true); show(link); }
    };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") hide(); };

    el.addEventListener("pointerover", over);
    el.addEventListener("pointerout", out);
    el.addEventListener("focusin", focus);
    el.addEventListener("focusout", hide);
    el.addEventListener("click", hide);
    addEventListener("scroll", hide, { passive: true });
    addEventListener("keydown", key);
    return () => {
      clearTimeout(timer);
      el.removeEventListener("pointerover", over);
      el.removeEventListener("pointerout", out);
      el.removeEventListener("focusin", focus);
      el.removeEventListener("focusout", hide);
      el.removeEventListener("click", hide);
      removeEventListener("scroll", hide);
      removeEventListener("keydown", key);
    };
  }, []);

  return (
    <div ref={root} className={className}>
      {children}
      {ready && createPortal(
        <div className="peek" aria-hidden data-open={open || undefined} data-glide={spot?.glide || undefined} style={{ translate: `${spot?.x ?? 0}px ${spot?.y ?? 0}px`, "--from": spot?.from } as CSSProperties}>
          <div className="peek-card">
            {Object.entries(cards).map(([id, c]) => (
              <div key={id} className="peek-face" data-on={id === spot?.id || undefined}>
                <div className="peek-picture">
                  {c.paper && <div className="peek-paper"><b>{c.paper}</b><i /><i /><i /><i /><i /><i /><em>Best Paper</em></div>}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {c.image && <img className={c.dark && "by-day"} src={c.image} alt="" width={254} height={159} />}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {c.dark && <img className="by-night" src={c.dark} alt="" width={254} height={159} loading="lazy" />}
                </div>
                <strong>{c.title}</strong>
                <span>{c.line}</span>
              </div>
            ))}
          </div>
        </div>, document.body)}
    </div>
  );
}
