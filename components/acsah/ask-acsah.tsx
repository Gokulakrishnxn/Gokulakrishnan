"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useMotionValue } from "motion/react";
import { ArrowUp, Square, X } from "lucide-react";
import { VoiceOrb } from "@/components/agents/voice-orb";
import { ENTITY_REGEX, entityFor, iconForLink } from "@/components/acsah/entity-icons";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

const OPEN_EVENT = "acsah:open";
const CLOSE_MS = 150;

export function openAcsah() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

type Message = { role: "user" | "assistant"; content: string };
type Phase = "closed" | "opening" | "open" | "closing";

// Nav trigger: the orb, "Ask Acsah", and the ⌘K hint
export function AskAcsahButton() {
  return (
    <button
      type="button"
      onClick={openAcsah}
      data-no-tap
      aria-label="Ask Acsah, Gokul's assistant (⌘K)"
      className="siri-chip group inline-flex h-8 items-center gap-2 rounded-full border border-border bg-surface pr-2 pl-1 text-[0.8125rem] text-muted-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors duration-150 hover:border-foreground/15 hover:text-foreground max-sm:size-8 max-sm:justify-center max-sm:p-0 sm:ml-1.5"
    >
      <VoiceOrb className="orb-float size-6 transition-transform duration-300 ease-[var(--ease-snappy)] group-hover:scale-110" activity={0.35} speed={1.3} />
      <span className="hidden sm:inline">Ask Acsah</span>
      <kbd className="hidden h-5 items-center gap-0.5 rounded-[5px] border border-border bg-background px-1.5 font-mono text-[0.6875rem] leading-none sm:inline-flex">
        <span className="text-[0.75rem]">⌘</span>K
      </kbd>
    </button>
  );
}

export function AcsahPanel() {
  const [phase, setPhase] = useState<Phase>("closed");
  const phaseRef = useRef(phase);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const activity = useMotionValue(0.3);

  const show = useCallback(() => {
    if (phaseRef.current === "open" || phaseRef.current === "opening") return;
    playSound("open", { emphasis: "subtle" });
    setPhase("opening");
  }, []);
  const hide = useCallback(() => {
    if (phaseRef.current === "closed" || phaseRef.current === "closing") return;
    playSound("close", { emphasis: "subtle" });
    setPhase("closing");
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        if (phaseRef.current === "open" || phaseRef.current === "opening") hide();
        else show();
      }
      if (event.key === "Escape") hide();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_EVENT, show);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_EVENT, show);
    };
  }, [show, hide]);

  useEffect(() => {
    if (phase === "opening") {
      const id = requestAnimationFrame(() => setPhase("open"));
      return () => cancelAnimationFrame(id);
    }
    if (phase === "open") field.current?.focus();
    if (phase === "closing") {
      const id = window.setTimeout(() => setPhase("closed"), CLOSE_MS);
      return () => window.clearTimeout(id);
    }
  }, [phase]);

  // keep the newest message in view while it streams
  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [messages]);

  // the orb livens up while Acsah is answering
  useEffect(() => {
    activity.set(busy ? 0.8 : 0.3);
  }, [busy, activity]);

  const send = useCallback(
    async (text: string) => {
      const question = text.trim();
      if (!question || busy) return;
      playSound("tap");
      setError(null);
      setInput("");
      const history: Message[] = [...messages, { role: "user", content: question }];
      setMessages([...history, { role: "assistant", content: "" }]);
      setBusy(true);
      const controller = new AbortController();
      abort.current = controller;

      try {
        const res = await fetch("/api/acsah", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ messages: history.slice(-19) }),
          signal: controller.signal,
        });
        if (!res.ok || !res.body) {
          const data = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(
            res.status === 503
              ? (data.error === "not-connected" ? "Acsah isn't switched on yet. You can still reach Gokul through the contact page." : (data.error ?? "Acsah is busy right now. Please try again in a moment."))
              : (data.error ?? "Something went wrong. Please try again."),
          );
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let answer = "";
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          answer += decoder.decode(value, { stream: true });
          setMessages([...history, { role: "assistant", content: answer }]);
        }
        playSound("ready", { emphasis: "subtle" });
      } catch (err) {
        if ((err as Error).name === "AbortError") {
          setMessages((prev) => prev.filter((m) => m.content));
        } else {
          setMessages(history);
          setError((err as Error).message);
          playSound("error", { emphasis: "subtle" });
        }
      } finally {
        setBusy(false);
        abort.current = null;
      }
    },
    [busy, messages],
  );

  if (phase === "closed") return null;
  const isOpen = phase === "open";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-start sm:px-4 sm:pt-[10vh]">
      <div
        aria-hidden
        onClick={hide}
        className={cn("t-backdrop absolute inset-0 bg-black/15 backdrop-blur-[2px] dark:bg-black/45", isOpen && "is-open")}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Ask Acsah"
        className={cn(
          "t-modal siri relative w-full rounded-t-[22px] sm:max-w-[34rem] sm:rounded-[22px]",
          isOpen && "is-open",
          phase === "closing" && "is-closing",
          busy && "is-active",
        )}
      >
        <div className="relative flex max-h-[85dvh] flex-col overflow-hidden rounded-[inherit] bg-surface sm:max-h-[min(78vh,40rem)]">
        <header className="flex items-center gap-3 px-4 pt-4 pb-2">
          <VoiceOrb className={cn("orb-float size-8", busy && "is-busy")} activity={activity} speed={busy ? 2 : 1.2} aria-label="Acsah" />
          <p className="min-w-0 flex-1 text-sm font-medium">Acsah</p>
          <button
            type="button"
            onClick={hide}
            aria-label="Close"
            className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </header>

        <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center py-6 text-center">
              <VoiceOrb className="orb-float size-28" activity={activity} speed={1.2} />
              <p className="mt-5 text-[0.9375rem] text-muted-foreground">Ask me anything about Gokulakrishnan</p>
            </div>
          ) : (
            <ol className="space-y-4" aria-live="polite">
              {messages.map((m, i) => (
                <li key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                  {m.role === "user" ? (
                    <p className="max-w-[85%] rounded-2xl rounded-br-md bg-muted px-3.5 py-2 text-sm whitespace-pre-wrap">
                      {m.content}
                    </p>
                  ) : m.content ? (
                    <div className="acsah-answer max-w-[92%] text-sm leading-relaxed">
                      <Markdown text={m.content} onNavigate={hide} />
                    </div>
                  ) : (
                    <span className="flex items-center gap-1 py-2" aria-label="Acsah is typing">
                      {[0, 1, 2].map((d) => (
                        <span
                          key={d}
                          className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60"
                          style={{ animationDelay: `${d * 120}ms` }}
                        />
                      ))}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          )}
          {error && <p className="mt-4 rounded-lg bg-muted px-3 py-2 text-[0.8125rem] text-muted-foreground">{error}</p>}
        </div>

        <form
          className="p-3 pt-1"
          onSubmit={(event) => {
            event.preventDefault();
            send(input);
          }}
        >
          <div className="flex items-end gap-2 rounded-2xl bg-muted px-3.5 py-2.5 transition-shadow focus-within:ring-2 focus-within:ring-[#8b5cf6]/25">
            <textarea
              ref={field}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  send(input);
                }
              }}
              rows={1}
              maxLength={2000}
              placeholder="Ask about Gokul…"
              aria-label="Your question"
              className="max-h-32 min-h-6 flex-1 resize-none bg-transparent text-base leading-6 outline-none placeholder:text-faint sm:text-sm"
              style={{ fieldSizing: "content" } as React.CSSProperties}
            />
            {busy ? (
              <button
                type="button"
                onClick={() => abort.current?.abort()}
                aria-label="Stop"
                data-no-tap
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-foreground text-background"
              >
                <Square className="size-3" fill="currentColor" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="Send"
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-foreground text-background transition-opacity disabled:opacity-30"
              >
                <ArrowUp className="size-4" />
              </button>
            )}
          </div>
        </form>
        </div>
      </div>
    </div>
  );
}

// Minimal markdown for Acsah's replies: paragraphs, "- " lists, **bold** and [links](url).
// Known names (projects, companies, tech) get their logo inline on first mention.
// Rendering is done by plain functions inside this one component, so the "first mention"
// bookkeeping happens in a single pass (React may render components twice in development).
function Markdown({ text, onNavigate }: { text: string; onNavigate: () => void }) {
  const seen = new Set<string>();
  const out: React.ReactNode[] = [];
  const blocks = text.trim().split(/\n{2,}/);

  blocks.forEach((block, b) => {
    // a block can mix lines of prose and runs of bullets
    let paragraph: string[] = [];
    let bullets: string[] = [];
    const flushParagraph = () => {
      if (!paragraph.length) return;
      out.push(
        <p key={`p${b}-${out.length}`} className="my-2 first:mt-0 last:mb-0 whitespace-pre-line">
          {inline(paragraph.join("\n"), onNavigate, seen)}
        </p>,
      );
      paragraph = [];
    };
    const flushBullets = () => {
      if (!bullets.length) return;
      out.push(
        <ul key={`u${b}-${out.length}`} className="my-2 list-disc space-y-1 pl-5 marker:text-faint">
          {bullets.map((l, j) => (
            <li key={j}>{inline(l, onNavigate, seen)}</li>
          ))}
        </ul>,
      );
      bullets = [];
    };
    for (const line of block.split("\n")) {
      if (/^\s*[-*•]\s+/.test(line)) {
        flushParagraph();
        bullets.push(line.replace(/^\s*[-*•]\s+/, ""));
      } else {
        flushBullets();
        paragraph.push(line);
      }
    }
    flushParagraph();
    flushBullets();
  });

  return <>{out}</>;
}

function logo(entityKey: string, icon: React.ReactNode) {
  return (
    <span aria-hidden className={cn("link-ico", entityKey === "ieee" && "!w-auto")}>
      {icon}
    </span>
  );
}

// plain text, with a logo before the first mention of each known name
function named(text: string, seen: Set<string>, keyPrefix: string): React.ReactNode[] {
  return text.split(ENTITY_REGEX).map((part, i) => {
    if (i % 2 === 0) return part;
    const entity = entityFor(part);
    if (!entity || seen.has(entity.key)) return part;
    seen.add(entity.key);
    return (
      <span key={`${keyPrefix}-${i}`} className="whitespace-nowrap">
        {logo(entity.key, entity.icon)}
        {part}
      </span>
    );
  });
}

function inline(text: string, onNavigate: () => void, seen: Set<string>): React.ReactNode[] {
  const parts = text.split(/(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
    if (link) {
      const [, label, href] = link;
      const found = iconForLink(href, label);
      const icon = found && !seen.has(found.key) ? found : null;
      if (icon) seen.add(icon.key);
      const content = (
        <span className="whitespace-nowrap">
          {icon && logo(icon.key, icon.icon)}
          {label}
        </span>
      );
      const linkClass = "link underline decoration-[#1d9bf0]/40 underline-offset-2";
      if (href.startsWith("/")) {
        return (
          <Link key={i} href={href} onClick={onNavigate} className={linkClass}>
            {content}
          </Link>
        );
      }
      if (/^(https?:|mailto:)/.test(href)) {
        return (
          <a key={i} href={href} target="_blank" rel="noreferrer" className={linkClass}>
            {content}
          </a>
        );
      }
      return <span key={i}>{label}</span>;
    }
    const bold = /^\*\*([^*]+)\*\*$/.exec(part);
    if (bold) {
      return (
        <strong key={i} className="font-medium">
          {named(bold[1], seen, `b${i}`)}
        </strong>
      );
    }
    return <span key={i}>{named(part, seen, `t${i}`)}</span>;
  });
}
