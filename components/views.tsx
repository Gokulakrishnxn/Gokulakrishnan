"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

const SEEN = "viewed:/";

/** A small mechanical counter with the number of times this page was opened. Each visitor counts once per browser session. */
export function Views() {
  const ref = useRef<HTMLSpanElement>(null);
  const [count, setCount] = useState<number | null>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    let gone = false, seen = false;
    try {
      seen = sessionStorage.getItem(SEEN) === "1";
      sessionStorage.setItem(SEEN, "1");
    } catch {}
    fetch("/api/views", { method: seen ? "GET" : "POST" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { views: number | null } | null) => { if (!gone && data?.views) setCount(data.views); })
      .catch(() => {});
    // The digits roll when you reach the footer, not while it is still off screen.
    const io = new IntersectionObserver((news) => { if (news.at(-1)!.isIntersecting) { setNear(true); io.disconnect(); } });
    io.observe(ref.current!);
    return () => { gone = true; io.disconnect(); };
  }, []);

  const digits = count === null ? [] : [...String(count)];
  const text = count === null ? "" : `${count.toLocaleString("en-US")} views`;
  return (
    <span ref={ref} className="views" data-on={(near && count !== null) || undefined} title={text && `${text} since October 2026`}>
      <span className="views-n" aria-hidden>
        {digits.map((d, i) => (
          <span key={i - digits.length} className="views-d">
            <span style={{ "--d": Number(d), transitionDelay: `${(digits.length - i) * 70}ms` } as CSSProperties}>{[..."0123456789"].map((n) => <i key={n}>{n}</i>)}</span>
          </span>
        ))}
      </span>
      <span className="views-word" aria-hidden>views</span>
      {text && <span className="sr">{text}</span>}
    </span>
  );
}
