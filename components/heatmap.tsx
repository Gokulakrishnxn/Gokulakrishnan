"use client";

import { useMemo, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { Day } from "@/lib/github";

const say = (iso: string) => new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso)).replace(",", "");
const month = (iso: string) => new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" }).format(new Date(iso));

export function Heatmap({ days, total }: { days: Day[]; total: number }) {
  const [on, setOn] = useState<number | null>(null);
  const weeks = Math.ceil(days.length / 7);

  const months = useMemo(() => {
    const out: { col: number; label: string }[] = [];
    for (let i = 0; i < days.length; i += 7) {
      const label = month(days[i].date);
      if (out.at(-1)?.label !== label) out.push({ col: i / 7 + 1, label });
    }
    return out.filter((m, i) => (out[i + 1]?.col ?? weeks + 1) - m.col >= 3).slice(0, 12);
  }, [days, weeks]);

  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const col = Math.floor(((e.clientX - r.left) / r.width) * weeks);
    const row = Math.floor(((e.clientY - r.top) / r.height) * 7);
    const i = Math.min(weeks - 1, Math.max(0, col)) * 7 + Math.min(6, Math.max(0, row));
    setOn(i < days.length ? i : null);
  };
  const move = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    setOn((v) => Math.min(days.length - 1, Math.max(0, (v ?? days.length - 1) + step)));
  };
  const day = on === null ? null : days[on];

  return (
    <div className="heat">
      <div className="heat-grid" role="application" aria-label={`GitHub activity, ${total} contributions in the last year. Use the arrow keys to read each day.`} tabIndex={0} onPointerMove={pick} onPointerDown={pick} onPointerLeave={() => setOn(null)} onKeyDown={move} onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) setOn(days.length - 1); }} onBlur={() => setOn(null)}>
        {days.map((d, i) => <i key={d.date} data-l={d.level} data-on={i === on || undefined} />)}
      </div>
      <div className="heat-months" style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` }} aria-hidden>
        {months.map((m) => <span key={m.col} style={{ gridColumnStart: m.col, gridRow: 1 }}>{m.label}</span>)}
      </div>
      <div className="heat-foot" aria-live="polite">
        <span><b>{(day ? day.count : total).toLocaleString("en-US")}</b> {(day ? day.count : total) === 1 ? "contribution" : "contributions"}</span>
        <span>{day ? say(day.date) : "Last 12 months"}</span>
      </div>
    </div>
  );
}
