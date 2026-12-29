"use client";

import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";

/* The bunny from the first version of this site: made of text characters, changes what it is doing every nine seconds, sleeps at night in India.
   One click and it reacts. Two or more and the chat opens. */

const loadChat = () => import("./footer-chat");
const Chat = lazy(loadChat);
const REACT_AFTER = 260; // wait this long in case a second click is coming
const CLICK_GAP = 500; // two clicks this close count as a double click
let hinted = false;

const MOODS = ["idle", "laptop", "coffee", "music", "blaster"] as const;
const EYES = { idle: "• •", laptop: "• •", coffee: "^ ^", music: "- -", blaster: "• •" };
const LABEL = { idle: "A bunny, awake", laptop: "A bunny, working on a laptop", coffee: "A bunny, sipping coffee", music: "A bunny, listening to music", blaster: "A bunny, with a toy blaster" };
const AWAKE = ["hi!", "ship it", "*wiggles ears*", "nice to meet you", "one more commit?", "you're doing great", "boop"];
const ASLEEP = ["zzz… 5 more minutes", "*snores softly*", "it's late, go to bed", "mmh… tomorrow"];
const pick = (list: string[]) => list[Math.floor(Math.random() * list.length)];

const nightInIndia = () => {
  const h = Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: "Asia/Kolkata" }).format(new Date()));
  return h >= 22 || h < 10;
};

export function FooterPet() {
  const ref = useRef<HTMLButtonElement>(null);
  const [asleep, setAsleep] = useState<boolean | null>(null);
  const [turn, setTurn] = useState(0);
  const [hover, setHover] = useState(false);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [says, setSays] = useState<{ id: number; text: string } | null>(null);
  const [hearts, setHearts] = useState<number[]>([]);
  const [seen, setSeen] = useState(false);
  const [chat, setChat] = useState<"open" | "closing" | null>(null);
  const [talking, setTalking] = useState(false);
  const clicks = useRef({ last: 0, timer: 0, openedAt: 0 });

  useEffect(() => {
    const check = () => setAsleep(nightInIndia());
    check();
    const t = setInterval(check, 60_000);
    const io = new IntersectionObserver((news) => setSeen(news.at(-1)!.isIntersecting));
    io.observe(ref.current!);
    return () => { clearInterval(t); io.disconnect(); };
  }, []);

  useEffect(() => {
    if (asleep !== false) return;
    const t = setInterval(() => setTurn((n) => n + 1), 9000);
    return () => clearInterval(t);
  }, [asleep, turn]);

  useEffect(() => {
    if (!says) return;
    const t = setTimeout(() => setSays(null), 2600);
    return () => clearTimeout(t);
  }, [says]);

  useEffect(() => {
    if (!seen || asleep === null || chat) return;
    const t = setInterval(() => setSays({ id: Date.now(), text: pick(asleep ? ASLEEP : AWAKE) }), 24_000);
    return () => clearInterval(t);
  }, [seen, asleep, chat]);

  useEffect(() => {
    if (asleep !== false || !seen || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const follow = (e: PointerEvent) => {
      const r = ref.current!.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const d = Math.max(1, Math.hypot(dx, dy)), far = 1.4 * Math.min(1, d / 160);
      setLook({ x: (dx / d) * far, y: (dy / d) * far });
    };
    addEventListener("pointermove", follow, { passive: true });
    return () => removeEventListener("pointermove", follow);
  }, [asleep, seen]);

  useEffect(() => {
    if (chat !== "closing") return;
    const t = setTimeout(() => setChat(null), 200);
    return () => clearTimeout(t);
  }, [chat]);

  useEffect(() => () => clearTimeout(clicks.current.timer), []);

  const close = useCallback((refocus: boolean) => {
    setChat((c) => (c ? "closing" : c));
    if (refocus) ref.current?.focus({ preventScroll: true });
  }, []);

  const click = () => {
    const c = clicks.current;
    const now = Date.now();
    if (chat === "open") {
      // The rest of a triple click must not close what the second one opened.
      if (now - c.openedAt > 600) close(false);
      return;
    }
    clearTimeout(c.timer);
    if (now - c.last < CLICK_GAP) {
      c.last = 0;
      c.openedAt = now;
      setSays(null);
      setChat("open");
    } else {
      c.last = now;
      c.timer = window.setTimeout(poke, REACT_AFTER);
    }
  };

  const poke = () => {
    if (!asleep) setTurn((n) => n + 1);
    const hint = `${matchMedia("(pointer: coarse)").matches ? "tap" : "click"} twice to chat`;
    setSays({ id: Date.now(), text: hinted ? pick(asleep ? ASLEEP : AWAKE) : asleep ? `zzz… ${hint}` : hint });
    hinted = true;
    const id = Date.now();
    setHearts((h) => [...h, id]);
    setTimeout(() => setHearts((h) => h.filter((x) => x !== id)), 1400);
  };

  const mood = MOODS[turn % MOODS.length];
  const sleeping = asleep && !chat;
  const eyes = chat ? (talking ? "^ ^" : "• •") : asleep ? (hover ? "- •" : "- -") : hover ? "^ ^" : EYES[mood];
  const doing = asleep || chat ? undefined : mood;

  return (
    <>
    <button ref={ref} type="button" className="pet" data-state={asleep === null ? undefined : sleeping ? "asleep" : "awake"} data-mood={doing}
      aria-label={`${asleep ? "A bunny, asleep" : LABEL[mood]}. Press twice to chat.`} aria-expanded={chat === "open"} title={chat ? undefined : `${asleep ? "Shh, it's night in India. " : ""}Double-click to chat`}
      onClick={click} onFocus={loadChat} onPointerEnter={() => { setHover(true); loadChat(); }} onPointerLeave={() => setHover(false)}>
      {says && <span key={says.id} className="pet-says" role="status">{says.text}</span>}
      {hearts.map((id, i) => <span key={id} className="pet-heart" data-odd={i % 2 || undefined} aria-hidden>♥</span>)}
      {asleep !== null && (
        <svg viewBox="0 0 40 40" fill="currentColor" aria-hidden>
          <g className="pet-head">
            <g transform="rotate(-12 18 15)">
              <text className="pet-ear pet-ear-l" x="11.5" y="19" fontSize="11">∩</text>
              <text className="pet-ear pet-ear-r" x="18.5" y="19" fontSize="11">∩</text>
            </g>
            <text className="pet-face" x="5.5" y="31" fontSize="10" letterSpacing="-0.5" style={{ transform: `translate(${look.x}px, ${look.y}px)` }}>(<tspan className="pet-eyes">{eyes}</tspan>)</text>
            {doing === "music" && (
              <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
                <path d="M5 26C5 14 31 14 31 26" />
                <rect x="3.6" y="24" width="3" height="5" rx="1.2" fill="currentColor" />
                <rect x="29.4" y="24" width="3" height="5" rx="1.2" fill="currentColor" />
              </g>
            )}
          </g>
          {sleeping && !hover && <><text className="pet-z" x="27" y="15" fontSize="5.5">z</text><text className="pet-z two" x="29" y="10" fontSize="4.5">z</text><text className="pet-z three" x="31" y="5" fontSize="3.5">z</text></>}
          {doing === "laptop" && (
            <>
              <g className="pet-laptop" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
                <path className="pet-lid" d="M9.500 30.200h17.600a1.500 1.500 0 0 1 1.500 1.500V41H8v-9.300a1.500 1.500 0 0 1 1.500-1.500Z" fill="var(--bg)" />
                <path d="M5 41.600h26.600" strokeWidth="1.900" strokeLinecap="round" />
              </g>
              <circle className="pet-logo" cx="18.3" cy="35.600" r="1.300" />
              <text className="pet-code" x="32" y="27" fontSize="6">{"{ }"}</text>
              <text className="pet-code two" x="34" y="24" fontSize="6">{"</>"}</text>
              <text className="pet-code three" x="33" y="28" fontSize="6">;</text>
            </>
          )}
          {doing === "coffee" && (
            <>
              <g className="pet-mug" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
                <path d="M34 25h6v4.500a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2Z" fill="currentColor" fillOpacity=".25" />
                <path d="M40 26.200h1a1.600 1.600 0 0 1 0 3.200h-1" />
              </g>
              <g fill="none" stroke="currentColor" strokeWidth=".9" strokeLinecap="round">
                <path className="pet-steam" d="M36 22.500c-1-1.200 1-2 0-3.400" />
                <path className="pet-steam two" d="M38.400 22.500c-1-1.200 1-2 0-3.400" />
              </g>
            </>
          )}
          {doing === "blaster" && (
            <>
              <g className="pet-blaster">
                <text x="32" y="30" fontSize="9">ﾉ</text>
                <text x="36.5" y="28.5" fontSize="8" textLength="18" lengthAdjust="spacingAndGlyphs">︻╦╤─</text>
              </g>
              <circle className="pet-shot" cx="56.5" cy="26.2" r="1.1" />
            </>
          )}
          {doing === "music" && <><text className="pet-note" x="33" y="22" fontSize="7">♪</text><text className="pet-note two" x="35" y="17" fontSize="6">♫</text></>}
        </svg>
      )}
    </button>
    {chat && <Suspense fallback={null}><Chat pet={ref} closing={chat === "closing"} onClose={close} onTalk={setTalking} /></Suspense>}
    </>
  );
}
