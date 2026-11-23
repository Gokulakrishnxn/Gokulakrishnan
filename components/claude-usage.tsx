"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import usage from "@/content/claude-usage.json";

// Footer heatmap of daily Claude Code usage. Data is a static snapshot written by
// `npm run claude-usage`; geometry matches the GitHub graph on the home page.

type Day = { date: string; tokens: number; requests: number; sessions: number };
type Cell = Day & { level: 0 | 1 | 2 | 3 | 4 };

const PITCH = 13;
const SIZE = 6;
const PAD = 2;
const DAY_MS = 86_400_000;

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

function formatDay(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

// a year of days ending on the snapshot date, so server and client render the same grid
function buildYear(): Cell[] {
  const byDate = new Map((usage.days as Day[]).map((d) => [d.date, d]));
  const active = (usage.days as Day[]).map((d) => d.tokens).filter((t) => t > 0).sort((a, b) => a - b);
  const q = (p: number) => active[Math.min(active.length - 1, Math.floor(p * active.length))] ?? 0;
  const cuts = [q(0.25), q(0.5), q(0.75)];
  const level = (d?: Day): Cell["level"] => {
    if (!d || d.requests === 0) return 0;
    return (1 + cuts.filter((c) => d.tokens > c).length) as Cell["level"];
  };

  const end = Date.parse(`${usage.updated}T00:00:00Z`);
  return Array.from({ length: 365 }, (_, i) => {
    const date = new Date(end - (364 - i) * DAY_MS).toISOString().slice(0, 10);
    const d = byDate.get(date);
    return { date, tokens: d?.tokens ?? 0, requests: d?.requests ?? 0, sessions: d?.sessions ?? 0, level: level(d) };
  });
}

export function ClaudeUsage() {
  const [maxWeeks, setMaxWeeks] = useState(53);
  const [tip, setTip] = useState<{ x: number; y: number; day: Cell } | null>(null);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      setMaxWeeks(Math.max(18, Math.min(53, Math.floor(entry.contentRect.width / 9.5))));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const year = useMemo(buildYear, []);
  const totals = useMemo(
    () => ({
      tokens: year.reduce((s, d) => s + d.tokens, 0),
      days: year.filter((d) => d.requests > 0).length,
    }),
    [year],
  );

  const weeks = useMemo(() => {
    const columns: (Cell | null)[][] = [];
    let column: (Cell | null)[] = Array(new Date(`${year[0].date}T00:00:00Z`).getUTCDay()).fill(null);
    for (const day of year) {
      column.push(day);
      if (column.length === 7) {
        columns.push(column);
        column = [];
      }
    }
    if (column.length) columns.push(column);
    return columns.slice(-maxWeeks);
  }, [year, maxWeeks]);

  const width = PAD * 2 + (weeks.length - 1) * PITCH + SIZE;
  const height = PAD * 2 + 6 * PITCH + SIZE;

  const paths = useMemo(() => {
    const byLevel: string[][] = [[], [], [], [], []];
    weeks.forEach((week, x) =>
      week.forEach((day, y) => {
        if (day) byLevel[day.level].push(`M${PAD + x * PITCH} ${PAD + y * PITCH}h${SIZE}v${SIZE}h-${SIZE}z`);
      }),
    );
    return byLevel.map((p) => p.join(""));
  }, [weeks]);

  const onMove = (event: React.PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const scale = width / rect.width;
    const x = Math.floor(((event.clientX - rect.left) * scale - PAD + (PITCH - SIZE) / 2) / PITCH);
    const y = Math.floor(((event.clientY - rect.top) * scale - PAD + (PITCH - SIZE) / 2) / PITCH);
    const day = weeks[x]?.[y];
    if (!day) return setTip(null);
    setTip({ x: (PAD + x * PITCH + SIZE / 2) / scale, y: (PAD + y * PITCH) / scale, day });
  };

  return (
    <div className="heat heat-cc" ref={wrap}>
      <div className="heat-cells">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`${compact.format(totals.tokens)} tokens generated with Claude Code across ${totals.days} days in the last year`}
          onPointerMove={onMove}
          onPointerLeave={() => setTip(null)}
        >
          {paths.map((d, level) => (d ? <path key={level} d={d} className={`heat-l${level}`} /> : null))}
        </svg>
        {tip && (
          <span className="heat-tip" style={{ "--x": `${tip.x}px`, "--y": `${tip.y}px` } as React.CSSProperties}>
            {tip.day.requests === 0
              ? `No Claude Code on ${formatDay(tip.day.date)}`
              : `${compact.format(tip.day.tokens)} tokens · ${tip.day.requests} requests on ${formatDay(tip.day.date)}`}
          </span>
        )}
      </div>
      <div className="heat-foot">
        <p>
          {compact.format(totals.tokens)} tokens generated with Claude Code across {totals.days} days
        </p>
        <p>Updated {formatDay(usage.updated)}</p>
      </div>
    </div>
  );
}
