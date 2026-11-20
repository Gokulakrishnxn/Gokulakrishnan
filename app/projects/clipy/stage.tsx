"use client";

// A faux-UI product demo, built the Stageshow way (benji.org/stageshow):
// a fixed-size stage drawn from state, a script that changes that state one
// beat at a time, and a cursor that aims at elements by name. The loop ends
// exactly where it began, so it repeats without a seam.

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, AnimatePresence } from "motion/react";
import { Pause, Play } from "lucide-react";
import styles from "./stage.module.css";

const W = 960;
const H = 600;

type Kind = "text" | "link" | "image";
type Item = { id: string; kind: Kind; title: string; rest?: string; badge?: string; tone?: string; age: string };
type Tab = "all" | "text" | "images" | "links";

type S = {
  open: boolean;
  tab: Tab;
  items: Item[];
  selected: string | null;
  marked: string[];
  highlight: "link" | "photo" | null;
  keys: string | null;
  toast: string | null;
  bounce: number;
};

const BASE: Item[] = [
  { id: "t1", kind: "text", title: "Ship v0.3 on Friday, then write the release notes", age: "2h" },
  { id: "j1", kind: "text", title: '{"status": "ok", "count": 3}', badge: "JSON", tone: "info", age: "5h" },
  { id: "r1", kind: "link", title: "github.com", rest: "/Gokulakrishnxn/Clipy", badge: "Repo", tone: "info", age: "1d" },
];
const COPIED_LINK: Item = { id: "l2", kind: "link", title: "youtube.com", rest: "/watch?v=dQw4…&utm_source=share", badge: "Tracked", tone: "warn", age: "now" };
const COPIED_PHOTO: Item = { id: "p2", kind: "image", title: "Image · 1280 × 960 · PNG", age: "now" };

const INITIAL: S = {
  open: false, tab: "all", items: BASE, selected: null, marked: [],
  highlight: null, keys: null, toast: null, bounce: 0,
};

/** What reduced-motion users see: Clipy open on Links with smart actions. */
const STILL: S = { ...INITIAL, open: true, tab: "links", items: [COPIED_LINK, ...BASE], selected: "l2" };

const TABS: { id: Tab; label: string }[] = [
  { id: "all", label: "All" }, { id: "text", label: "Text" }, { id: "images", label: "Images" }, { id: "links", label: "Links" },
];

function visible(items: Item[], tab: Tab) {
  if (tab === "all") return items;
  const kind: Kind = tab === "text" ? "text" : tab === "images" ? "image" : "link";
  return items.filter((i) => i.kind === kind);
}

function count(items: Item[], tab: Tab) {
  return visible(items, tab).length;
}

function chips(item: Item | undefined): { id: string; label: string }[] {
  if (!item) return [];
  if (item.kind === "image") return [{ id: "save", label: "Save to Downloads" }, { id: "size", label: "Copy size" }];
  if (item.badge === "JSON") return [{ id: "pretty", label: "Pretty JSON" }, { id: "min", label: "Minify JSON" }];
  if (item.badge === "Tracked") return [{ id: "open", label: "Open" }, { id: "clean", label: "Clean link" }, { id: "md", label: "Markdown link" }];
  if (item.kind === "link") return [{ id: "open", label: "Open" }, { id: "clone", label: "git clone" }, { id: "md", label: "Markdown link" }];
  return [{ id: "upper", label: "UPPERCASE" }, { id: "title", label: "Title Case" }, { id: "snake", label: "snake_case" }];
}

class Stopped extends Error {}

export function ClipyStage() {
  const reduce = useReducedMotion();
  const frame = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [frameW, setFrameW] = useState(W);
  const [state, setState] = useState<S>(INITIAL);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const onScreen = useRef(true);
  const x = useMotionValue(470);
  const y = useMotionValue(560);
  const press = useMotionValue(1);

  // Fit the fixed design size to the column.
  useLayoutEffect(() => {
    const el = frame.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setFrameW(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Don't run the script while the stage is scrolled away.
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { onScreen.current = e.isIntersecting; }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => { pausedRef.current = paused; }, [paused]);

  useEffect(() => {
    if (reduce) {
      // A still frame (STILL) is rendered instead; keep the cursor out of view.
      x.set(0); y.set(-100);
      return;
    }
    let stopped = false;
    const live = () => { if (stopped) throw new Stopped(); };
    // "set resolves once painted": two frames, or 60 ms if frames are throttled.
    const raf = () => new Promise<void>((r) => {
      const t = setTimeout(r, 60);
      requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(t); r(); }));
    });
    const hold = async () => { while (pausedRef.current || !onScreen.current) { live(); await new Promise((r) => setTimeout(r, 150)); } };

    // The act: every beat awaits, checks it is still running, and respects pause.
    const a = {
      wait: async (ms: number) => {
        let left = ms;
        while (left > 0) { await hold(); live(); const step = Math.min(left, 100); await new Promise((r) => setTimeout(r, step)); left -= step; }
      },
      set: async (patch: Partial<S> | ((s: S) => Partial<S>)) => {
        await hold(); live();
        setState((s) => ({ ...s, ...(typeof patch === "function" ? patch(s) : patch) }));
        await raf();
      },
      move: async (to: { at: string } | { x: number; y: number }) => {
        await hold(); live();
        let tx: number, ty: number;
        if ("at" in to) {
          const el = stage.current?.querySelector<HTMLElement>(`[data-at="${to.at}"]`);
          const root = stage.current?.getBoundingClientRect();
          if (!el || !root) return;
          const r = el.getBoundingClientRect();
          const k = root.width / W;
          tx = (r.left - root.left + r.width / 2) / k;
          ty = (r.top - root.top + r.height / 2) / k;
        } else { tx = to.x; ty = to.y; }
        const d = Math.hypot(tx - x.get(), ty - y.get());
        const duration = Math.min(0.9, 0.28 + d / 1400);
        await Promise.all([
          animate(x, tx, { duration, ease: [0.3, 0, 0.2, 1] }),
          animate(y, ty, { duration, ease: [0.3, 0, 0.2, 1] }),
        ]);
        live();
      },
      click: async (target: { at: string }, then?: Partial<S> | ((s: S) => Partial<S>)) => {
        await a.move(target);
        await animate(press, 0.82, { duration: 0.08 });
        if (then) await a.set(then);
        await animate(press, 1, { duration: 0.12 });
      },
    };

    async function script() {
      // 1. Copy a tracked link from Notes.
      await a.wait(700);
      await a.move({ at: "doc-link" });
      await a.set({ highlight: "link" });
      await a.wait(350);
      await a.set((s) => ({ keys: "⌘C", items: [COPIED_LINK, ...s.items], bounce: s.bounce + 1 }));
      await a.wait(900);
      await a.set({ keys: null, highlight: null });

      // 2. Copy a photo.
      await a.move({ at: "doc-photo" });
      await a.set({ highlight: "photo" });
      await a.wait(300);
      await a.set((s) => ({ keys: "⌘C", items: [COPIED_PHOTO, ...s.items], bounce: s.bounce + 1 }));
      await a.wait(900);
      await a.set({ keys: null, highlight: null });

      // 3. Open Clipy.
      await a.set({ keys: "⇧⌘V" });
      await a.wait(350);
      await a.set({ open: true, selected: "p2" });
      await a.wait(900);
      await a.set({ keys: null });

      // 4. Links tab → Clean link.
      await a.click({ at: "tab-links" }, { tab: "links", selected: "l2" });
      await a.wait(800);
      await a.click({ at: "chip-clean" }, (s) => ({ toast: "Copied clean link", bounce: s.bounce + 1 }));
      await a.wait(1500);
      await a.set({ toast: null });

      // 5. Images tab.
      await a.click({ at: "tab-images" }, { tab: "images", selected: "p2" });
      await a.wait(1100);

      // 6. Back to All, select the two new clips and delete them.
      await a.click({ at: "tab-all" }, { tab: "all", selected: "p2" });
      await a.wait(500);
      await a.set({ keys: "⌘ click" });
      await a.click({ at: "row-p2" }, { marked: ["p2"] });
      await a.wait(350);
      await a.click({ at: "row-l2" }, { marked: ["p2", "l2"], selected: "l2" });
      await a.wait(500);
      await a.set({ keys: null });
      await a.click({ at: "bar-delete" }, (s) => ({ items: s.items.filter((i) => !s.marked.includes(i.id)), marked: [], selected: "t1", toast: "Deleted 2 items" }));
      await a.wait(1300);

      // 7. Close and return to the very first frame.
      await a.set({ toast: null, keys: "esc" });
      await a.wait(250);
      await a.set({ open: false });
      await a.move({ x: 470, y: 560 });
      await a.set({ ...INITIAL, bounce: 0 });
      await a.wait(200);
    }

    (async () => {
      try { for (;;) await script(); } catch (e) { if (!(e instanceof Stopped)) throw e; }
    })();
    return () => { stopped = true; };
  }, [reduce, x, y, press]);

  const view = reduce ? STILL : state;

  // Camera: on narrow screens frame half the stage and pan to whatever is
  // happening (Notes while copying, Clipy once it opens) instead of shrinking
  // the whole desktop until the text is unreadable.
  const narrow = frameW < 640;
  const viewW = narrow ? 480 : W;
  const scale = frameW / viewW;
  const panX = narrow ? (view.open ? 470 : 24) : 0;

  const list = visible(view.items, view.tab);
  const current = list.find((i) => i.id === view.selected) ?? list[0];
  const selecting = view.marked.length > 0;

  return (
    <figure className={styles.wrap}>
      <div ref={frame} className={styles.frame} style={{ height: H * scale }} aria-hidden="true">
        <div ref={stage} className={styles.stage} style={{ width: W, height: H, transform: `scale(${scale}) translateX(${-panX}px)` }}>
          {/* Menu bar */}
          <div className={styles.menubar}>
            <span className={styles.app}>Notes</span><span>File</span><span>Edit</span><span>View</span>
            <span className={styles.spacer} />
            <motion.span
              key={view.bounce}
              className={styles.clip}
              data-at="menu-icon"
              initial={view.bounce ? { y: 0, scaleX: 1 } : false}
              animate={view.bounce ? { y: [0, 2, -4, 0], scaleX: [1, 0.8, 1.05, 1] } : {}}
              transition={{ duration: 0.65, ease: "easeOut" }}
            >
              <ClipMark />
            </motion.span>
            <span>Fri 9:41</span>
          </div>

          {/* Notes window */}
          <div className={styles.doc}>
            <div className={styles.titlebar}><i /><i /><i /><span>Trip ideas</span></div>
            <div className={styles.docBody}>
              <h3>Weekend in Pondicherry</h3>
              <p>Cafés on White Town, a sunrise walk on the promenade, and the long drive back through Auroville.</p>
              <p className={styles.linkLine}>
                <span data-at="doc-link" className={view.highlight === "link" ? styles.hl : undefined}>
                  youtube.com/watch?v=dQw4…&amp;utm_source=share
                </span>
              </p>
              <div data-at="doc-photo" className={`${styles.photo} ${view.highlight === "photo" ? styles.photoHl : ""}`} />
              <p className={styles.muted}>Budget: ₹ 4,800 + 2 × 650</p>
            </div>
          </div>

          {/* Clipy panel */}
          <AnimatePresence>
            {view.open && (
              <motion.div
                className={styles.panel}
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
              >
                <div className={styles.search}>⌕ <span>Search</span></div>
                <div className={styles.tabs}>
                  {TABS.map((t) => (
                    <span key={t.id} data-at={`tab-${t.id}`} className={view.tab === t.id ? styles.tabOn : undefined}>
                      {t.label} <b>{count(view.items, t.id) || ""}</b>
                    </span>
                  ))}
                </div>
                <div className={styles.rows}>
                  <AnimatePresence initial={false}>
                    {list.map((item, i) => {
                      const on = item.id === current?.id;
                      const marked = view.marked.includes(item.id);
                      return (
                        <motion.div
                          layout
                          key={item.id}
                          data-at={`row-${item.id}`}
                          className={`${styles.row} ${on ? styles.rowOn : ""} ${marked && !on ? styles.rowMarked : ""}`}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: item.kind === "image" ? 52 : 34 }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.22 }}
                        >
                          {selecting && <span className={styles.check}>{marked ? "●" : "○"}</span>}
                          <span className={`${styles.tile} ${styles[item.kind]}`} />
                          <span className={styles.rowTitle}>
                            {item.kind === "link" ? <><strong>{item.title}</strong><em>{item.rest}</em></> : item.title}
                          </span>
                          {item.badge && <span className={`${styles.badge} ${styles[item.tone ?? "info"]}`}>{item.badge}</span>}
                          <span className={styles.age}>{item.age}</span>
                          <span className={styles.age}>⌘{i + 1}</span>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
                <div className={styles.bar}>
                  {view.toast ? (
                    <span className={styles.toast}>✓ {view.toast}</span>
                  ) : selecting ? (
                    <>
                      <span className={styles.barTitle}>{view.marked.length} selected</span>
                      <span className={styles.spacer} />
                      <span className={styles.chip}>Pin</span>
                      <span className={`${styles.chip} ${styles.danger}`} data-at="bar-delete">Delete</span>
                      <span className={styles.chip}>Done</span>
                    </>
                  ) : (
                    <>
                      <span className={styles.barTitle}>✦ Smart actions</span>
                      <div className={styles.chips}>
                        {chips(current).map((c, n) => (
                          <span key={c.id} data-at={`chip-${c.id}`} className={styles.chip}>{c.label} <b>{n + 1}</b></span>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Keys being pressed */}
          <AnimatePresence>
            {view.keys && (
              <motion.div key={view.keys} className={styles.keys}
                initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} transition={{ duration: 0.16 }}>
                {view.keys}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Cursor */}
          <motion.div className={styles.cursor} style={{ x, y, scale: press }}>
            <svg width="22" height="26" viewBox="0 0 22 26"><path d="M2 2v19l5-4.6 3.4 7.6 3.3-1.5-3.3-7.4H17z" fill="#111" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" /></svg>
          </motion.div>
        </div>
      </div>
      <figcaption className={styles.caption}>
        <span>Copy a link and a photo, open Clipy with ⇧⌘V, clean the link, then select and delete.</span>
        {!reduce && (
          <button type="button" className={styles.pause} onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play demo" : "Pause demo"}>
            {paused ? <Play size={13} /> : <Pause size={13} />}
          </button>
        )}
      </figcaption>
    </figure>
  );
}

export function ClipMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 18 18" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5 16.2V6.6A4 4 0 0 1 13 6.6V10.4A2 2 0 0 1 9 10.4V6.8" />
    </svg>
  );
}
