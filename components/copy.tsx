"use client";

import { useEffect, useState } from "react";

export function Copy({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 1600);
    return () => clearTimeout(t);
  }, [done]);
  return (
    <button type="button" className="copy" data-done={done || undefined} aria-label={done ? "Copied" : "Copy command"} onClick={() => navigator.clipboard.writeText(text).then(() => setDone(true), () => {})}>
      <svg className="idle" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden><rect x="1.8" y="5" width="9.2" height="9.2" rx="2" /><path d="M5 5V3.8a2 2 0 0 1 2-2h5.2a2 2 0 0 1 2 2V9a2 2 0 0 1-2 2H11" /></svg>
      <svg className="done" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m3 8.6 3.3 3.2L13 4.6" /></svg>
    </button>
  );
}
