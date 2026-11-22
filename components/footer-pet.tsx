"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BunnyChat } from "@/components/bunny-chat";

// A tiny text-glyph bunny beside the clock: asleep "(- -)" from 10pm to 10am in India.
// It behaves like a little companion: it breathes, its eyes follow the cursor, it perks up
// (or peeks, if asleep) on hover, and a click gets hearts and a line in a speech bubble.
// By day it drifts between blinking, sipping coffee, bobbing to music and firing a toy
// blaster "(• •)ﾉ︻╦╤─"; a click skips ahead. Drawn from type characters and a few strokes,
// like a kaomoji.
function isNight(timeZone: string) {
  const hour = Number(
    new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone }).format(new Date()),
  );
  return hour >= 22 || hour < 10;
}

const ACTIVITIES = ["idle", "coffee", "music", "blaster"] as const;
type Activity = (typeof ACTIVITIES)[number];

const EYES: Record<Activity, string> = { idle: "• •", coffee: "^ ^", music: "- -", blaster: "• •" };
const LABELS: Record<Activity, string> = {
  idle: "A bunny, awake",
  coffee: "A bunny, sipping coffee",
  music: "A bunny, listening to music",
  blaster: "A bunny, with a toy blaster",
};
const ACTIVITY_MS = 9_000;

// what it says on a click, or now and then on its own; swap these for your own lines
const DAY_LINES = ["hi!", "ship it", "*wiggles ears*", "nice to meet you", "one more commit?", "you're doing great", "boop"];
const NIGHT_LINES = ["zzz… 5 more minutes", "*snores softly*", "it's late, go to bed", "mmh… tomorrow"];
const IDLE_LINE_MS = 24_000;
const BUBBLE_MS = 2_600;

const pick = (lines: string[]) => lines[Math.floor(Math.random() * lines.length)];

export function FooterPet({ timeZone }: { timeZone: string }) {
  const [night, setNight] = useState<boolean | null>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const update = () => setNight(isNight(timeZone));
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, [timeZone]);

  useEffect(() => {
    if (night !== false) return;
    const id = window.setInterval(() => setStep((s) => s + 1), ACTIVITY_MS);
    return () => window.clearInterval(id);
  }, [night, step]);

  const reduced = useReducedMotion();
  const root = useRef<HTMLSpanElement>(null);
  const [hover, setHover] = useState(false);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [bubble, setBubble] = useState<{ id: number; text: string } | null>(null);
  const [hearts, setHearts] = useState<number[]>([]);
  const [onScreen, setOnScreen] = useState(false);
  // where the bunny sits on the page (not the screen), captured once when the chat opens
  const [chat, setChat] = useState<{ left: number; top: number } | null>(null);
  const clickTimer = useRef<number | null>(null);

  const say = (text: string) => setBubble({ id: Date.now(), text });

  // the bubble fades out on its own
  useEffect(() => {
    if (!bubble) return;
    const id = window.setTimeout(() => setBubble(null), BUBBLE_MS);
    return () => window.clearTimeout(id);
  }, [bubble]);

  // only chatter while it's visible
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [night]);

  useEffect(() => {
    if (!onScreen || night === null) return;
    const id = window.setInterval(() => say(pick(night ? NIGHT_LINES : DAY_LINES)), IDLE_LINE_MS);
    return () => window.clearInterval(id);
  }, [onScreen, night]);

  // eyes follow the cursor while awake
  useEffect(() => {
    if (night !== false || reduced) return;
    const onMove = (e: PointerEvent) => {
      const r = root.current?.getBoundingClientRect();
      if (!r) return;
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const d = Math.max(1, Math.hypot(dx, dy));
      const k = Math.min(1, d / 160) * 1.4;
      setLook({ x: (dx / d) * k, y: (dy / d) * k });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [night, reduced]);

  if (night === null) return <span className="inline-block size-8 shrink-0" aria-hidden />;

  // a single click waits a beat, so a double-click opens the chat without also poking
  function onClick(e: React.MouseEvent) {
    // clicks inside the chat (a portal) still bubble here through React; ignore them
    if (!e.currentTarget.contains(e.target as Node)) return;
    if (clickTimer.current) window.clearTimeout(clickTimer.current);
    clickTimer.current = window.setTimeout(() => {
      clickTimer.current = null;
      poke();
    }, 240);
  }
  function openChat(e: React.MouseEvent) {
    if (!e.currentTarget.contains(e.target as Node)) return;
    if (clickTimer.current) window.clearTimeout(clickTimer.current);
    clickTimer.current = null;
    setBubble(null);
    const r = root.current?.getBoundingClientRect();
    setChat(r ? { left: r.left + window.scrollX, top: r.top + window.scrollY } : null);
  }

  function poke() {
    if (!night) setStep((s) => s + 1);
    say(pick(night ? NIGHT_LINES : DAY_LINES));
    if (!reduced) {
      const id = Date.now();
      setHearts((h) => [...h, id]);
      window.setTimeout(() => setHearts((h) => h.filter((x) => x !== id)), 1400);
    }
  }

  const activity: Activity = ACTIVITIES[step % ACTIVITIES.length];
  const label = night ? "A bunny, asleep" : LABELS[activity];

  return (
    <span
      className="pet inline-block size-8 shrink-0 -translate-y-1.5 text-muted-foreground"
      data-state={night ? "asleep" : "awake"}
      data-activity={night ? undefined : activity}
      role="img"
      aria-label={label}
      title={`${night ? "Shh, it's night in India" : label.replace("A bunny, ", "")} · double-click to chat`}
      ref={root}
      onClick={onClick}
      onDoubleClick={openChat}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      style={{ position: "relative", cursor: "pointer" }}
    >
      {/* speech bubble */}
      <AnimatePresence>
        {bubble && (
          <motion.span
            key={bubble.id}
            role="status"
            initial={{ opacity: 0, y: 6, scale: 0.9, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -4, filter: "blur(4px)" }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            className="pointer-events-none absolute bottom-[calc(100%+2px)] left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg border border-border bg-surface px-2 py-1 font-mono text-[0.6875rem] text-foreground shadow-[0_6px_20px_-8px_rgba(0,0,0,0.35)]"
            style={{ originY: 1 }}
          >
            {bubble.text}
            <span className="absolute top-full left-1/2 -mt-[5px] size-2 -translate-x-1/2 rotate-45 border-r border-b border-border bg-surface" />
          </motion.span>
        )}
      </AnimatePresence>

      {/* hearts on a click */}
      <AnimatePresence>
        {hearts.map((id, i) => (
          <motion.span
            key={id}
            aria-hidden
            initial={{ opacity: 0, y: 0, x: 0, scale: 0.5 }}
            animate={{ opacity: [0, 1, 1, 0], y: -26, x: i % 2 ? 7 : -5, scale: 1 }}
            transition={{ duration: 1.3, ease: "easeOut" }}
            className="pointer-events-none absolute top-0 left-1/2 text-[0.625rem] text-[var(--mk-accent)]"
          >
            ♥
          </motion.span>
        ))}
      </AnimatePresence>

      <motion.svg
        animate={reduced ? undefined : { y: night ? [0, -0.8, 0] : [0, -1.5, 0], scaleY: night ? [1, 1.03, 1] : [1, 1.015, 1] }}
        transition={{ duration: night ? 3.6 : 1.8, repeat: Infinity, ease: "easeInOut" }}
        style={{ originY: 1 }}
        viewBox="0 0 40 40"
        className="size-full overflow-visible"
        fill="currentColor"
        fontFamily='ui-monospace, "SF Mono", Menlo, monospace'
        fontWeight={600}
      >
        <g className="pet-head">
          {/* ears: two arches, leaning like a sleepy rabbit */}
          <g transform="rotate(-12 18 15)">
            <text className="pet-ear pet-ear-l" x="11.5" y="19" fontSize="11">
              ∩
            </text>
            <text className="pet-ear pet-ear-r" x="18.5" y="19" fontSize="11">
              ∩
            </text>
          </g>
          {/* face */}
          <text x="5.5" y="31" fontSize="10" letterSpacing="-0.5" style={{ transform: `translate(${look.x}px, ${look.y}px)`, transition: "transform 150ms ease-out" }}>
            (
            <tspan className="pet-eyes">{chat ? "• •" : night ? (hover ? "- •" : "- -") : hover ? "^ ^" : EYES[activity]}</tspan>)
          </text>
          {activity === "music" && !night && (
            // headphones: a band over the head, a cup at each side
            <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
              <path d="M5 26 C5 14, 31 14, 31 26" />
              <rect x="3.6" y="24" width="3" height="5" rx="1.2" fill="currentColor" />
              <rect x="29.4" y="24" width="3" height="5" rx="1.2" fill="currentColor" />
            </g>
          )}
        </g>

        {night && !hover && !chat && (
          <>
            <text className="pet-z pet-z1" x="27" y="15" fontSize="5.5">
              z
            </text>
            <text className="pet-z pet-z2" x="29" y="10" fontSize="4.5">
              z
            </text>
            <text className="pet-z pet-z3" x="31" y="5" fontSize="3.5">
              z
            </text>
          </>
        )}

        {activity === "coffee" && !night && (
          <>
            {/* a small mug with a handle; it lifts for a sip now and then */}
            <g className="pet-mug" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
              <path d="M34 25 h6 v4.5 a2 2 0 0 1 -2 2 h-2 a2 2 0 0 1 -2 -2 Z" fill="currentColor" fillOpacity="0.25" />
              <path d="M40 26.2 h1 a1.6 1.6 0 0 1 0 3.2 h-1" />
            </g>
            <g fill="none" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round">
              <path className="pet-steam" d="M36 22.5 c-1 -1.2 1 -2 0 -3.4" />
              <path className="pet-steam pet-steam-2" d="M38.4 22.5 c-1 -1.2 1 -2 0 -3.4" />
            </g>
          </>
        )}

        {activity === "blaster" && !night && (
          <>
            {/* ﾉ︻╦╤─ : a raised arm and the blaster. textLength pins the gun to one width,
                whatever font a device falls back to for these characters. It reaches about
                19px past the pet's box, into the footer's 24px gap, so the row never grows */}
            <g className="pet-blaster">
              <text x="32" y="30" fontSize="9">
                ﾉ
              </text>
              <text x="36.5" y="28.5" fontSize="8" textLength="18" lengthAdjust="spacingAndGlyphs">
                ︻╦╤─
              </text>
            </g>
            <circle className="pet-shot" cx="56.5" cy="26.2" r="1.1" />
          </>
        )}

        {activity === "music" && !night && (
          <>
            <text className="pet-note" x="33" y="22" fontSize="7">
              ♪
            </text>
            <text className="pet-note pet-note-2" x="35" y="17" fontSize="6">
              ♫
            </text>
          </>
        )}
      </motion.svg>

      <BunnyChat open={!!chat} anchor={chat} onClose={() => setChat(null)} />
    </span>
  );
}
