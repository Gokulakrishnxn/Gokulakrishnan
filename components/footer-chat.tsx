"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type RefObject } from "react";
import { answer, STARTERS, type Answer } from "@/content/bunny";

type Message = { id: number; you: string; bunny?: Answer };
type Props = { pet: RefObject<HTMLButtonElement | null>; closing: boolean; onClose: (refocus: boolean) => void; onTalk: (on: boolean) => void };

/** The chat that grows out of the bunny on a double click. */
export default function FooterChat({ pet, closing, onClose, onTalk }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const [text, setText] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const thinking = messages.some((m) => !m.bunny);

  useEffect(() => {
    input.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(true); };
    const away = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!root.current?.contains(t) && !pet.current?.contains(t)) onClose(false);
    };
    addEventListener("keydown", key);
    addEventListener("pointerdown", away);
    return () => { removeEventListener("keydown", key); removeEventListener("pointerdown", away); };
  }, [onClose, pet]);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
    const last = messages.at(-1);
    if (!last) return;
    if (!last.bunny) {
      const t = setTimeout(() => setMessages((all) => all.map((m) => (m.id === last.id ? { ...m, bunny: answer(m.you) } : m))), 620);
      return () => clearTimeout(t);
    }
    onTalk(true);
    const t = setTimeout(() => onTalk(false), last.bunny.text.split(" ").length * 34 + 500);
    return () => { clearTimeout(t); onTalk(false); };
  }, [messages, onTalk]);

  const ask = (question: string) => {
    const you = question.trim();
    if (!you || thinking) return;
    setText("");
    setMessages((all) => [...all, { id: Date.now(), you }]);
    input.current?.focus({ preventScroll: true });
  };
  const submit = (e: FormEvent) => { e.preventDefault(); ask(text); };
  const chips = STARTERS.filter((s) => !messages.some((m) => m.you === s)).slice(0, messages.length ? 2 : 3);

  return (
    <div ref={root} className="chat" role="dialog" aria-label="Chat with the bunny" data-closing={closing || undefined} data-talk={messages.length > 0 || undefined}>
      {messages.length > 0 && (
        <div ref={log} className="chat-log" role="log" aria-live="polite" tabIndex={0} aria-label="Messages">
          {messages.map((m) => (
            <div key={m.id}>
              <p className="chat-you">{m.you}</p>
              {m.bunny ? (
                <p className="chat-bunny">
                  {m.bunny.text.split(" ").map((w, i) => <span key={i} style={{ animationDelay: `${i * 34}ms` }}>{w} </span>)}
                  {m.bunny.href && <Link className="link" href={m.bunny.href} style={{ animationDelay: `${m.bunny.text.split(" ").length * 34 + 80}ms` }}>{m.bunny.link}</Link>}
                </p>
              ) : <p className="chat-bunny dots" aria-label="Thinking"><i /><i /><i /></p>}
            </div>
          ))}
        </div>
      )}
      {!thinking && chips.length > 0 && (
        <div className="chat-chips" key={messages.length}>
          {chips.map((c, i) => <button key={c} type="button" onClick={() => ask(c)} style={{ animationDelay: `${(messages.length ? 700 : 240) + i * 60}ms` }}>{c}</button>)}
        </div>
      )}
      <form className="chat-bar" onSubmit={submit}>
        <svg className="chat-face" width="30" height="30" viewBox="0 0 40 40" fill="currentColor" aria-hidden>
          <g transform="rotate(-12 18 15)"><text x="11.5" y="19" fontSize="11">∩</text><text x="18.5" y="19" fontSize="11">∩</text></g>
          <text x="5.5" y="31" fontSize="10" letterSpacing="-0.5">({thinking ? "- -" : "• •"})</text>
        </svg>
        <input ref={input} value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask the bunny about Gokul…" maxLength={200} aria-label="Your question" autoComplete="off" enterKeyHint="send" />
        <button type="submit" disabled={!text.trim() || thinking} aria-label="Send">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M8 13V3M3.800 7.200 8 3l4.200 4.200" /></svg>
        </button>
      </form>
    </div>
  );
}
