"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatedNumber } from "@/components/animated-number";
import { playSound } from "@/lib/sound";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

type Day = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };

// beny.one geometry: 6px squares with a 4px rounded stroke on a 13px pitch
const PITCH = 13;
const SIZE = 6;
const PAD = 2;
const RANGES = [
  { key: "7d", days: 7, label: "last 7 days" },
  { key: "30d", days: 30, label: "last 30 days" },
  { key: "90d", days: 90, label: "last 90 days" },
  { key: "1y", days: 366, label: "last year" },
] as const;

const API = `https://github-contributions-api.jogruber.de/v4/${site.handle}?y=last`;

// a fixed, Sunday-aligned placeholder year, so the server render never reads the clock
function emptyYear(): Day[] {
  const start = Date.UTC(2025, 0, 5);
  return Array.from({ length: 365 }, (_, i) => ({
    date: new Date(start + i * 86_400_000).toISOString().slice(0, 10),
    count: 0,
    level: 0,
  }));
}

function formatDay(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function ContributionGraph() {
  const [days, setDays] = useState<Day[] | null>(null);
  const [range, setRange] = useState<(typeof RANGES)[number]>(RANGES[3]);
  const [maxWeeks, setMaxWeeks] = useState(53);
  const [tip, setTip] = useState<{ x: number; y: number; day: Day } | null>(null);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(API)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { contributions: Day[] } | null) => {
        if (cancelled || !data) return;
        const today = new Date().toISOString().slice(0, 10);
        setDays(data.contributions.filter((d) => d.date <= today));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // fewer weeks on narrow screens so each cell stays big enough to read
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      setMaxWeeks(Math.max(18, Math.min(53, Math.floor(entry.contentRect.width / 9.5))));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const source = useMemo(() => days ?? emptyYear(), [days]);

  const { weeks, total } = useMemo(() => {
    // columns are Sunday-first weeks, oldest on the left
    const columns: (Day | null)[][] = [];
    const first = new Date(`${source[0].date}T00:00:00Z`).getUTCDay();
    let column: (Day | null)[] = Array(first).fill(null);
    for (const day of source) {
      column.push(day);
      if (column.length === 7) {
        columns.push(column);
        column = [];
      }
    }
    if (column.length) columns.push(column);
    const shown = columns.slice(-maxWeeks);
    const recent = source.slice(-range.days);
    return { weeks: shown, total: recent.reduce((sum, d) => sum + d.count, 0) };
  }, [source, maxWeeks, range]);

  const cutoff = source[Math.max(0, source.length - range.days)]?.date ?? "";
  const width = PAD * 2 + (weeks.length - 1) * PITCH + SIZE;
  const height = PAD * 2 + 6 * PITCH + SIZE;

  // one path per level, like beny.one, so the SVG stays tiny
  const paths = useMemo(() => {
    const inRange: string[][] = [[], [], [], [], []];
    const outRange: string[] = [];
    weeks.forEach((week, x) =>
      week.forEach((day, y) => {
        if (!day) return;
        const d = `M${PAD + x * PITCH} ${PAD + y * PITCH}h${SIZE}v${SIZE}h-${SIZE}z`;
        if (day.date < cutoff) outRange.push(d);
        else inRange[day.level].push(d);
      }),
    );
    return { inRange: inRange.map((p) => p.join("")), outRange: outRange.join("") };
  }, [weeks, cutoff]);

  const onMove = (event: React.PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const scale = width / rect.width;
    const x = Math.floor(((event.clientX - rect.left) * scale - PAD + (PITCH - SIZE) / 2) / PITCH);
    const y = Math.floor(((event.clientY - rect.top) * scale - PAD + (PITCH - SIZE) / 2) / PITCH);
    const day = weeks[x]?.[y];
    if (!day || !days) return setTip(null);
    setTip({
      x: (PAD + x * PITCH + SIZE / 2) / scale,
      y: (PAD + y * PITCH) / scale,
      day,
    });
  };

  return (
    <div className="heat" ref={wrap}>
      <div className="heat-cells">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`${total.toLocaleString("en-US")} contributions on GitHub in the ${range.label}`}
          onPointerMove={onMove}
          onPointerLeave={() => setTip(null)}
          className={cn(!days && "animate-pulse")}
        >
          <g className="heat-out">
            <path d={paths.outRange} className="heat-l0" />
          </g>
          {paths.inRange.map((d, level) =>
            d ? <path key={level} d={d} className={`heat-l${level}`} /> : null,
          )}
        </svg>
        {tip && (
          <span
            className="heat-tip"
            style={{ "--x": `${tip.x}px`, "--y": `${tip.y}px` } as React.CSSProperties}
          >
            {tip.day.count === 0 ? "No" : tip.day.count} contribution
            {tip.day.count === 1 ? "" : "s"} on {formatDay(tip.day.date)}
          </span>
        )}
      </div>

      <div className="heat-foot">
        <p aria-live="polite">
          {days ? <AnimatedNumber value={total} /> : "—"} contributions on{" "}
          <a href={site.links.github} target="_blank" rel="noreferrer" className="link text-muted-foreground">
            GitHub
          </a>{" "}
          in the {range.label}
        </p>
        <div className="heat-ranges" role="group" aria-label="Window">
          {RANGES.map((r) => (
            <button
              key={r.key}
              type="button"
              aria-pressed={r.key === range.key}
              onClick={() => {
                if (r.key === range.key) return;
                playSound("select", { emphasis: "subtle" });
                setRange(r);
              }}
              className={cn("heat-tab", r.key === range.key && "is-on")}
            >
              {r.key}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
