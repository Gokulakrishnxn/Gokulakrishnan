"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";

type Turn = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = ["How can I work with him?"];

/** The footer bunny's face, ears and all, drawn the same way (type characters in an SVG). */
function BunnyGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={className}
      fill="currentColor"
      fontFamily='ui-monospace, "SF Mono", Menlo, monospace'
      fontWeight={600}
      aria-hidden
    >
      <g transform="rotate(-12 18 15)">
        <text x="11.5" y="19" fontSize="11">∩</text>
        <text x="18.5" y="19" fontSize="11">∩</text>
      </g>
      <text x="5.5" y="31" fontSize="10" letterSpacing="-0.5">(• •)</text>
    </svg>
  );
}

const SPRING = { type: "spring", stiffness: 420, damping: 30 } as const;

/**
 * Chat with the footer bunny. Opens beside the bunny (full width on phones), streams answers
 * from /api/ask (grounded in public/llm.txt). Escape, the close button or a click outside
 * closes it.
 */
export function BunnyChat({
  open,
  anchor,
  onClose,
}: {
  open: boolean;
  /** the bunny's position on the page (document coordinates), to open just above it */
  anchor: { left: number; top: number } | null;
  onClose: () => void;
}) {
  const reduced = useReducedMotion();
  const [question, setQuestion] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => input.current?.focus(), 120);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node) && !(e.target as Element).closest?.(".pet")) onClose();
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open, onClose]);

  // keep the newest message in view while the answer streams
  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [turns]);

  useEffect(() => () => abort.current?.abort(), []);

  async function ask(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    setQuestion("");
    setBusy(true);
    const history = turns.slice(-6);
    setTurns([...turns, { role: "user", content: q }, { role: "assistant", content: "" }]);

    abort.current = new AbortController();
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question: q, history }),
        signal: abort.current.signal,
      });
      if (!res.ok || !res.body) {
        // the route explains itself (not set up, rate limited…) in plain text
        const msg = (await res.text().catch(() => "")) || "Something went wrong. Try again in a moment.";
        setTurns((t) => [...t.slice(0, -1), { role: "assistant", content: msg }]);
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let answer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        setTurns((t) => [...t.slice(0, -1), { role: "assistant", content: answer }]);
      }
    } catch {
      setTurns((t) => [...t.slice(0, -1), { role: "assistant", content: "Something went wrong. Try again in a moment." }]);
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    ask(question);
  }

  // Pinned to the page just above the bunny, as wide as the page column (lined up with the
  // footer), so it never covers the footer and moves with the page as you scroll.
  const frame: React.CSSProperties = (() => {
    if (!anchor || typeof window === "undefined") return { position: "fixed", left: 12, right: 12, bottom: 12, zIndex: 50 };
    const column = document.querySelector("footer")?.getBoundingClientRect();
    if (column) {
      return { position: "absolute", left: column.left + window.scrollX, top: anchor.top - 12, width: column.width, zIndex: 50 };
    }
    const vw = document.documentElement.clientWidth;
    return { position: "absolute", left: window.scrollX + 12, top: anchor.top - 12, width: vw - 24, zIndex: 50 };
  })();
  const wide = !!anchor;

  if (typeof document === "undefined") return null;

  // rendered on <body>: the bunny's box is transformed, which would trap a fixed panel
  return createPortal(
    <AnimatePresence>
      {open && (
        <div key="bunny-chat" style={frame}>
          <motion.div
            ref={root}
            role="dialog"
            aria-label="Chat with the bunny"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 6, filter: "blur(6px)" }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            // anchored to the frame's bottom edge, so it grows upward from the bunny
            style={{ position: wide ? "absolute" : "relative", bottom: 0, left: 0, width: "100%" }}
            className="flex flex-col gap-2"
          >
            {/* answers float above the bar as bubbles, no card behind them */}
            <div
              ref={scroller}
              data-lenis-prevent
              className="flex max-h-[min(50vh,340px)] flex-col gap-1.5 overflow-y-auto overscroll-contain rounded-2xl bg-gradient-to-b from-background/0 via-background/85 to-background px-1 [mask-image:linear-gradient(to_bottom,transparent,#000_18px)]"
            >
              {turns.length === 0 ? (
                <div className="flex flex-wrap justify-start gap-1.5 pt-4">
                  {SUGGESTIONS.map((q, i) => (
                    <motion.button
                      key={q}
                      type="button"
                      onClick={() => ask(q)}
                      initial={reduced ? false : { opacity: 0, y: 10, scale: 0.9, filter: "blur(4px)" }}
                      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                      transition={{ ...SPRING, delay: 0.3 + 0.07 * i }}
                      className="rounded-full border border-border bg-background px-3 py-1 text-[0.75rem] text-foreground/80 shadow-[0_6px_18px_-8px_rgba(0,0,0,0.35)] transition-colors hover:bg-muted hover:text-foreground"
                    >
                      {q}
                    </motion.button>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col gap-1.5 pt-4">
                  {turns.map((t, i) => (
                    <motion.p
                      key={i}
                      initial={reduced ? false : { opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      className={cn(
                        "max-w-[85%] rounded-2xl px-3 py-1.5 text-[0.8125rem] leading-relaxed",
                        t.role === "user"
                          ? "self-end rounded-br-md bg-foreground text-background shadow-[0_6px_18px_-8px_rgba(0,0,0,0.35)]"
                          : "self-start rounded-bl-md border border-border bg-background text-foreground shadow-[0_6px_18px_-8px_rgba(0,0,0,0.35)]",
                      )}
                    >
                      {t.content || (
                        <span aria-label="Thinking" className="inline-flex gap-1 py-1">
                          {[0, 1, 2].map((d) => (
                            <motion.span
                              key={d}
                              className="block size-1 rounded-full bg-current opacity-50"
                              animate={reduced ? undefined : { y: [0, -3, 0] }}
                              transition={{ duration: 0.8, repeat: Infinity, delay: d * 0.15 }}
                            />
                          ))}
                        </span>
                      )}
                    </motion.p>
                  ))}
                </div>
              )}
            </div>

            {/* the bar: bunny face, question, send */}
            <motion.form
              onSubmit={onSubmit}
              // unrolls from the bunny's side like a capsule opening
              initial={reduced ? false : { clipPath: "inset(0 calc(100% - 56px) 0 0 round 999px)" }}
              animate={{ clipPath: "inset(0 0px 0 0 round 999px)" }}
              exit={reduced ? undefined : { clipPath: "inset(0 calc(100% - 56px) 0 0 round 999px)", transition: { duration: 0.2 } }}
              transition={{ type: "spring", stiffness: 260, damping: 30, mass: 0.9 }}
              className="relative flex h-14 items-center gap-3 rounded-full border border-border bg-background/95 pr-2 pl-2 shadow-[0_16px_40px_-16px_rgba(0,0,0,0.45)] backdrop-blur-xl"
            >
              {/* a thin light catching the top edge */}
              <motion.span
                aria-hidden
                initial={reduced ? false : { left: "-40%", opacity: 0 }}
                animate={{ left: "30%", opacity: 1 }}
                transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1], delay: 0.15 }}
                className="pointer-events-none absolute -top-px h-px w-2/5 bg-gradient-to-r from-transparent via-foreground/40 to-transparent"
              />
              <motion.span
                aria-hidden
                initial={reduced ? false : { scale: 0.3, rotate: -25, y: 8 }}
                animate={{ scale: 1, rotate: 0, y: 0 }}
                transition={{ ...SPRING, delay: 0.05 }}
                className="grid size-10 shrink-0 place-items-center rounded-full bg-muted text-foreground/80"
              >
                <BunnyGlyph className="size-8 overflow-visible" />
              </motion.span>
              <motion.input
                initial={reduced ? false : { opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.18 }}
                ref={input}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask the bunny about Gokul…"
                maxLength={500}
                aria-label="Your question"
                className="h-full min-w-0 flex-1 bg-transparent text-[0.9375rem] text-foreground outline-none placeholder:text-muted-foreground"
              />
              <motion.button
                initial={reduced ? false : { opacity: 0, scale: 0.6, rotate: -45 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ ...SPRING, delay: 0.25 }}
                type="submit"
                disabled={!question.trim() || busy}
                aria-label="Send"
                className="grid size-10 shrink-0 place-items-center rounded-full border border-border text-foreground transition-[opacity,background-color] hover:bg-muted disabled:opacity-40"
              >
                <ArrowUp className="size-4" />
              </motion.button>
            </motion.form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
