"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { ChevronUp, ListTree } from "lucide-react";
import { RailToc, type RailTocItem } from "@/components/ui/rail-toc";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

type SideRailProps = { items: RailTocItem[]; title: string; offset?: number };

// Desktop: a sticky rail in the left margin. Below 1024px there is no margin, so the
// same rail opens from a floating pill that always shows where you are.
export function SideRail({ items, title, offset = 120 }: SideRailProps) {
  if (items.length === 0) return null;
  return (
    <>
      <aside className="absolute top-0 right-[calc(100%+2.5rem)] hidden h-full w-44 lg:block xl:right-[calc(100%+3.5rem)] xl:w-52">
        <div className="sticky top-24">
          <RailToc items={items} offset={offset} title={title} className="rail w-full!" />
        </div>
      </aside>
      <MobileRail items={items} title={title} offset={offset} />
    </>
  );
}

function useActiveIndex(items: RailTocItem[], offset: number) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      let index = 0;
      items.forEach((item, i) => {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= offset + 1) index = i;
      });
      setActive(index);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [items, offset]);
  return active;
}

function MobileRail({ items, title, offset }: Required<SideRailProps>) {
  const [open, setOpen] = useState(false);
  const active = useActiveIndex(items, offset);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = () => {
    playSound(open ? "close" : "open", { emphasis: "subtle" });
    setOpen(!open);
  };

  // portal to <body> so page transforms can't capture the fixed pill
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  if (!mounted) return null;

  return createPortal(
    <div
      ref={root}
      className="mobile-rail fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-4 lg:hidden"
    >
      <div className="relative w-full max-w-[22rem]">
        <div
          className={cn("rail-sheet absolute inset-x-0 bottom-full mb-2", open && "is-open")}
          // keep the closed sheet out of the tab order and away from taps
          inert={!open}
        >
          <div
            className="max-h-[55vh] overflow-y-auto overscroll-contain rounded-2xl border border-border bg-surface/95 p-4 shadow-[0_16px_48px_-12px_rgba(0,0,0,0.25)] backdrop-blur-xl"
            onClickCapture={(event) => {
              // a pick scrolls the page; close so the reader can see where they landed
              if ((event.target as HTMLElement).closest("button")) setTimeout(() => setOpen(false), 120);
            }}
          >
            <RailToc items={items} offset={offset} title={title} className="rail w-full!" />
          </div>
        </div>

        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-label={`${title}: ${items[active]?.label ?? ""}`}
          className="flex h-11 w-full items-center gap-2.5 rounded-full border border-border bg-surface/90 pr-3 pl-4 text-left text-sm shadow-[0_8px_28px_-10px_rgba(0,0,0,0.28)] backdrop-blur-xl"
        >
          <ListTree className="size-4 shrink-0 text-muted-foreground" />
          <span className="min-w-0 flex-1 truncate">
            <span className="text-muted-foreground">{title} · </span>
            {items[active]?.label}
          </span>
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {active + 1}/{items.length}
          </span>
          <ChevronUp
            className={cn(
              "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
              open && "rotate-180",
            )}
          />
        </button>
      </div>
    </div>,
    document.body,
  );
}
