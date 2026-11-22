"use client";

// A reusable faux-UI product demo, built the Stageshow way (benji.org/stageshow), the same
// model as the Clipy stage: a fixed-size stage drawn from state, a script that changes that
// state one beat at a time, and a cursor that aims at elements by name ([data-at="…"]).
// Scripts should end exactly where they began, so the loop repeats without a seam.

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion } from "motion/react";
import { Pause, Play } from "lucide-react";
import styles from "./stageshow.module.css";

type Patch<S> = Partial<S> | ((s: S) => Partial<S>);

export type Act<S> = {
  /** pause for a beat (respects the pause button and off-screen) */
  wait: (ms: number) => Promise<void>;
  /** change the scene; resolves once painted */
  set: (patch: Patch<S>) => Promise<void>;
  /** glide the cursor to an element by name, or to stage coordinates */
  move: (to: { at: string } | { x: number; y: number }) => Promise<void>;
  /** move, press, optionally change the scene, release */
  click: (target: { at: string }, then?: Patch<S>) => Promise<void>;
  /** show a keystroke badge at the bottom (null hides it) */
  keys: (label: string | null) => Promise<void>;
};

class Stopped extends Error {}

export function Stageshow<S>({
  initial,
  still,
  script,
  caption,
  width = 960,
  height = 600,
  background,
  cursorStart = { x: 470, y: 560 },
  pan,
  children,
}: {
  initial: S;
  /** the single frame reduced-motion users see */
  still: S;
  script: (a: Act<S>, initial: S) => Promise<void>;
  caption: string;
  width?: number;
  height?: number;
  background?: string;
  cursorStart?: { x: number; y: number };
  /** on narrow screens, how far (in stage px) to pan for this scene; default centres */
  pan?: (view: S) => number;
  children: (view: S) => ReactNode;
}) {
  const reduce = useReducedMotion();
  const frame = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [frameW, setFrameW] = useState(width);
  const [state, setState] = useState<S>(initial);
  const [keys, setKeys] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const onScreen = useRef(true);
  const x = useMotionValue(cursorStart.x);
  const y = useMotionValue(cursorStart.y);
  const press = useMotionValue(1);
  // the script is defined inline by callers; keep the latest without restarting the loop
  const scriptRef = useRef(script);
  useEffect(() => {
    scriptRef.current = script;
  });

  // fit the fixed design size to the column
  useLayoutEffect(() => {
    const el = frame.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setFrameW(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // don't run the script while the stage is scrolled away
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      onScreen.current = e.isIntersecting;
    }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    if (reduce) {
      x.set(0);
      y.set(-100);
      return;
    }
    let stopped = false;
    const live = () => {
      if (stopped) throw new Stopped();
    };
    const raf = () =>
      new Promise<void>((r) => {
        const t = setTimeout(r, 60);
        requestAnimationFrame(() => requestAnimationFrame(() => {
          clearTimeout(t);
          r();
        }));
      });
    const hold = async () => {
      while (pausedRef.current || !onScreen.current) {
        live();
        await new Promise((r) => setTimeout(r, 150));
      }
    };

    const a: Act<S> = {
      wait: async (ms) => {
        let left = ms;
        while (left > 0) {
          await hold();
          live();
          const step = Math.min(left, 100);
          await new Promise((r) => setTimeout(r, step));
          left -= step;
        }
      },
      set: async (patch) => {
        await hold();
        live();
        setState((s) => ({ ...s, ...(typeof patch === "function" ? patch(s) : patch) }));
        await raf();
      },
      move: async (to) => {
        await hold();
        live();
        let tx: number;
        let ty: number;
        if ("at" in to) {
          const el = stage.current?.querySelector<HTMLElement>(`[data-at="${to.at}"]`);
          const root = stage.current?.getBoundingClientRect();
          if (!el || !root) return;
          const r = el.getBoundingClientRect();
          const k = root.width / width;
          tx = (r.left - root.left + r.width / 2) / k;
          ty = (r.top - root.top + r.height / 2) / k;
        } else {
          tx = to.x;
          ty = to.y;
        }
        const d = Math.hypot(tx - x.get(), ty - y.get());
        const duration = Math.min(0.9, 0.28 + d / 1400);
        await Promise.all([
          animate(x, tx, { duration, ease: [0.3, 0, 0.2, 1] }),
          animate(y, ty, { duration, ease: [0.3, 0, 0.2, 1] }),
        ]);
        live();
      },
      click: async (target, then) => {
        await a.move(target);
        await animate(press, 0.82, { duration: 0.08 });
        if (then) await a.set(then);
        await animate(press, 1, { duration: 0.12 });
      },
      keys: async (label) => {
        await hold();
        live();
        setKeys(label);
        await raf();
      },
    };

    (async () => {
      try {
        for (;;) {
          await scriptRef.current(a, initial);
          // back to the very first frame
          await a.keys(null);
          await a.move(cursorStart);
          await a.set(initial);
          await a.wait(200);
        }
      } catch (e) {
        if (!(e instanceof Stopped)) throw e;
      }
    })();
    return () => {
      stopped = true;
    };
    // initial/cursorStart are constants per stage
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce, x, y, press]);

  const view = reduce ? still : state;

  // Camera: on narrow screens frame half the stage and pan to the action, instead of
  // shrinking the whole scene until the text is unreadable.
  const narrow = frameW < 640;
  const viewW = narrow ? width / 2 : width;
  const scale = frameW / viewW;
  const panX = narrow ? (pan ? pan(view) : width / 4) : 0;

  const stageStyle: CSSProperties = {
    width,
    height,
    transform: `scale(${scale}) translateX(${-panX}px)`,
    background,
  };

  return (
    <figure className={styles.wrap}>
      <div ref={frame} className={styles.frame} style={{ height: height * scale }} aria-hidden="true">
        <div ref={stage} className={styles.stage} style={stageStyle}>
          {children(view)}

          <AnimatePresence>
            {!reduce && keys && (
              <motion.div
                key={keys}
                className={styles.keys}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.16 }}
              >
                {keys}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div className={styles.cursor} style={{ x, y, scale: press }}>
            <svg width="22" height="26" viewBox="0 0 22 26">
              <path d="M2 2v19l5-4.6 3.4 7.6 3.3-1.5-3.3-7.4H17z" fill="#111" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
            </svg>
          </motion.div>
        </div>
      </div>
      <figcaption className={styles.caption}>
        <span>{caption}</span>
        {!reduce && (
          <button
            type="button"
            className={styles.pause}
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Play demo" : "Pause demo"}
          >
            {paused ? <Play size={13} /> : <Pause size={13} />}
          </button>
        )}
      </figcaption>
    </figure>
  );
}
