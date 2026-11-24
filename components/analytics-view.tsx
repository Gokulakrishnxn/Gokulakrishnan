"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import type { Analytics, Row } from "@/lib/umami";

type Range = Analytics["range"];
const RANGES: { id: Range; label: string }[] = [
  { id: "7d", label: "7 days" },
  { id: "30d", label: "30 days" },
  { id: "all", label: "All time" },
];

const nf = new Intl.NumberFormat("en-US");
const duration = (s: number) => (s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`);

function countryName(code: string) {
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code.toUpperCase()) ?? code;
  } catch {
    return code;
  }
}

const cleanReferrer = (r: string) => r.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");

// The public analytics dashboard: totals, a daily chart and top lists.
// Data comes from /api/analytics (aggregates only).
export function AnalyticsView() {
  const [range, setRange] = useState<Range>("30d");
  const [data, setData] = useState<Analytics | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/analytics?range=${range}`, { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<Analytics>) : Promise.reject(new Error(String(res.status)))))
      .then((json) => {
        setData(json);
        setState("ready");
      })
      .catch((err) => {
        if (err?.name !== "AbortError") setState("error");
      });
    return () => controller.abort();
  }, [range]);

  return (
    <div>
      <div role="tablist" aria-label="Time range" className="inline-flex rounded-lg bg-muted p-0.5">
        {RANGES.map((r) => (
          <button
            key={r.id}
            role="tab"
            type="button"
            aria-selected={range === r.id}
            onClick={() => {
              if (r.id === range) return;
              setState("loading");
              setRange(r.id);
            }}
            className={cn(
              "min-h-8 rounded-md px-3 text-[0.8125rem] transition-colors",
              range === r.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {r.label}
          </button>
        ))}
      </div>

      <div aria-live="polite" className="mt-4">
        {state === "error" && (
          <p className="rounded-lg bg-muted p-4 text-[0.8125rem] text-muted-foreground">
            Analytics aren&apos;t available right now. Please try again later.
          </p>
        )}
        {state === "loading" && !data && <Skeleton />}
        {data && state !== "error" && <Panel data={data} dim={state === "loading"} />}
      </div>
    </div>
  );
}

function Skeleton() {
  return (
    <div aria-hidden className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-16 animate-pulse rounded-lg bg-muted" />
        ))}
      </div>
      <div className="h-32 animate-pulse rounded-lg bg-muted" />
    </div>
  );
}

function Panel({ data, dim }: { data: Analytics; dim: boolean }) {
  const t = data.totals;
  return (
    <div className={cn("space-y-5 transition-opacity", dim && "opacity-50")}>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Views" value={nf.format(t.pageviews)} />
        <Stat label="Visitors" value={nf.format(t.visitors)} />
        <Stat label="Bounce rate" value={`${t.bounceRate}%`} />
        <Stat label="Avg. visit" value={duration(t.avgSeconds)} />
      </div>

      <p className="flex items-center gap-2 text-[0.8125rem] text-muted-foreground">
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60 motion-reduce:animate-none" />
          <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
        </span>
        {nf.format(data.online)} {data.online === 1 ? "person" : "people"} online now
      </p>

      <Chart series={data.series} />

      <div className="grid gap-5 sm:grid-cols-2">
        <List title="Countries" rows={data.countries} format={countryName} />
        <List title="Top pages" rows={data.pages} />
        <List title="Referrers" rows={data.referrers} format={cleanReferrer} />
        <List title="Browsers" rows={data.browsers} />
        <List title="Systems" rows={data.systems} />
        <List title="Devices" rows={data.devices} />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-muted px-3 py-2.5">
      <div className="text-[0.75rem] text-muted-foreground">{label}</div>
      <div className="mt-0.5 text-lg font-medium tabular-nums">{value}</div>
    </div>
  );
}

// dependency-free area chart; scales to any width through the viewBox
function Chart({ series }: { series: Analytics["series"] }) {
  if (series.length < 2) {
    return <p className="rounded-lg bg-muted p-4 text-[0.8125rem] text-muted-foreground">Not enough data for a chart yet.</p>;
  }
  const W = 600;
  const H = 140;
  const max = Math.max(1, ...series.map((s) => s.pageviews));
  const x = (i: number) => (i / (series.length - 1)) * W;
  const y = (v: number) => H - 6 - (v / max) * (H - 18);
  const line = series.map((s, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(s.pageviews).toFixed(1)}`).join(" ");
  const first = series[0].date;
  const last = series[series.length - 1].date;
  const fmt = (d: string) =>
    new Date(`${d}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

  return (
    <figure>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Daily page views from ${fmt(first)} to ${fmt(last)}, peaking at ${nf.format(max)}`}
        className="h-32 w-full text-foreground"
        preserveAspectRatio="none"
      >
        <path d={`${line} L${W} ${H} L0 ${H} Z`} fill="currentColor" opacity="0.08" />
        <path d={line} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <figcaption className="mt-1 flex justify-between text-[0.75rem] text-muted-foreground">
        <span>{fmt(first)}</span>
        <span>Peak {nf.format(max)} / day</span>
        <span>{fmt(last)}</span>
      </figcaption>
    </figure>
  );
}

function List({ title, rows, format }: { title: string; rows: Row[]; format?: (label: string) => string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <section>
      <h3 className="mb-1.5 text-[0.75rem] font-medium uppercase tracking-wide text-muted-foreground">{title}</h3>
      {rows.length === 0 ? (
        <p className="text-[0.8125rem] text-muted-foreground">No data yet</p>
      ) : (
        <ul className="space-y-1">
          {rows.map((r) => (
            <li key={r.label} className="relative flex items-center justify-between gap-3 rounded px-2 py-1 text-[0.8125rem]">
              <span aria-hidden className="absolute inset-y-0 left-0 rounded bg-muted" style={{ width: `${(r.value / max) * 100}%` }} />
              <span className="relative min-w-0 truncate">{format ? format(r.label) : r.label}</span>
              <span className="relative tabular-nums text-muted-foreground">{nf.format(r.value)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
