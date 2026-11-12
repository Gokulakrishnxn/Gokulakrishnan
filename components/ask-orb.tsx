"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUp, X } from "lucide-react";
import { cn } from "@/lib/utils";

type Turn = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = ["What's Gokul's stack?", "What is Quarix?", "How can I work with him?"];

// A small glass orb in the nav. Tap it and it grows into a search bar over the nav; answers
// drop down beneath it in Messages-style bubbles (your question blue on the right, the answer
// grey on the left), streamed from /api/ask. Escape, the close button or a tap outside closes it.
export function AskOrb() {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  // keep the newest bubble in view as the answer streams in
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
      if (!res.body) throw new Error("no body");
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

  const orb = (
    <span className="ask-orb size-[22px] shrink-0 rounded-full">
      <span aria-hidden className="ask-orb-core" />
      <span aria-hidden className="ask-orb-rim" />
      <span aria-hidden className="ask-orb-shine" />
    </span>
  );

  return (
    <div ref={root}>
      <button
        type="button"
        aria-label="Ask about Gokul"
        aria-expanded={open}
        aria-controls="ask-bar"
        onClick={() => setOpen(true)}
        className="inline-flex size-8 items-center justify-center rounded-md transition-transform duration-300 ease-[var(--ease-snappy)] hover:scale-110 active:scale-95"
      >
        {orb}
      </button>

      {/* the orb grows into a search bar laid over the nav; on phones it spans the whole nav */}
      <form
        id="ask-bar"
        onSubmit={onSubmit}
        inert={!open}
        className={cn(
          "absolute top-1/2 right-0 left-0 z-40 flex h-10 -translate-y-1/2 origin-right items-center gap-2 rounded-full border border-foreground/10 bg-surface pr-1 pl-2 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.3)] transition-[opacity,transform] duration-200 ease-[var(--ease-smooth-out)] sm:left-auto sm:w-[22rem]",
          open ? "scale-x-100 opacity-100" : "pointer-events-none scale-x-50 opacity-0",
        )}
      >
        {orb}
        <input
          ref={input}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={500}
          placeholder="Ask about Gokul…"
          aria-label="Ask about Gokul"
          className="min-w-0 flex-1 bg-transparent text-[0.875rem] outline-none placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          disabled={!question.trim() || busy}
          aria-label="Send"
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-[#0A84FF] text-white transition-opacity disabled:bg-foreground/20"
        >
          <ArrowUp className="size-4" strokeWidth={2.5} />
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close"
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      </form>

      {/* answers drop down beneath the bar: suggestions first, then the conversation */}
      <div
        role="region"
        aria-label="Answers about Gokul"
        inert={!open}
        className={cn(
          "absolute top-full right-0 left-0 z-40 mt-3 transition-[opacity,transform] duration-200 ease-[var(--ease-smooth-out)] sm:left-auto sm:w-[22rem]",
          open ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-1 opacity-0",
        )}
      >
        {turns.length === 0 ? (
          <div className="flex flex-wrap justify-end gap-1.5">
            {SUGGESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => ask(q)}
                className="rounded-full border border-[#0A84FF]/40 bg-surface px-3 py-1 text-[0.8125rem] text-[#0A84FF] shadow-sm transition-colors hover:bg-[#0A84FF]/10"
              >
                {q}
              </button>
            ))}
          </div>
        ) : (
          <div
            ref={scroller}
            aria-live="polite"
            className="flex max-h-80 flex-col gap-1.5 overflow-y-auto rounded-3xl border border-foreground/10 bg-surface p-3 shadow-[0_16px_48px_-12px_rgba(0,0,0,0.3)]"
          >
            {turns.map((t, i) =>
              t.role === "assistant" && !t.content ? (
                <Bubble key={i} from="assistant">
                  <span className="ask-typing" aria-label="Typing">
                    <span />
                    <span />
                    <span />
                  </span>
                </Bubble>
              ) : (
                <Bubble key={i} from={t.role}>
                  {t.content}
                </Bubble>
              ),
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Bubble({ from, children }: { from: Turn["role"]; children: React.ReactNode }) {
  return (
    <p
      className={cn(
        "max-w-[85%] rounded-[18px] px-3.5 py-2 text-[0.875rem] leading-snug whitespace-pre-wrap",
        from === "user"
          ? "self-end rounded-br-md bg-[#0A84FF] text-white"
          : "self-start rounded-bl-md bg-[#E9E9EB] text-[#111] dark:bg-[#26262A] dark:text-[#f2f2f2]",
      )}
    >
      {children}
    </p>
  );
}
