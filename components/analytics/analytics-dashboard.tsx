"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { DonutChart } from "@/components/arc/donut-chart/donut-chart";
import { LineChart } from "@/components/arc/line-chart/line-chart";
import { MetricCard } from "@/components/arc/metric-card/metric-card";
import type { AnalyticsData, Ranked, RangeKey } from "@/lib/analytics";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

const RANGE_TABS: { key: RangeKey; label: string; long: string }[] = [
  { key: "24h", label: "24h", long: "previous 24 hours" },
  { key: "7d", label: "7d", long: "previous 7 days" },
  { key: "30d", label: "30d", long: "previous 30 days" },
  { key: "90d", label: "90d", long: "previous 90 days" },
];

const grouped = new Intl.NumberFormat("en-US");

// true direction vs the previous period; huge jumps from a tiny base read as ">999%"
function change(now: number, before: number | undefined) {
  if (before === undefined || before === 0) return undefined;
  const delta = ((now - before) / before) * 100;
  const rounded = Math.round(Math.abs(delta));
  if (rounded === 0) return "No change";
  return `${delta > 0 ? "+" : "−"}${rounded > 999 ? ">999" : rounded}%`;
}

function flag(code: string) {
  if (!/^[A-Z]{2}$/i.test(code)) return "🌐";
  return String.fromCodePoint(...[...code.toUpperCase()].map((c) => 127397 + c.charCodeAt(0)));
}

const regionNames =
  typeof Intl !== "undefined" && "DisplayNames" in Intl
    ? new Intl.DisplayNames(["en"], { type: "region" })
    : null;

export function AnalyticsDashboard() {
  const [range, setRange] = useState<RangeKey>("30d");
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "off">("loading");

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- show the loading state for the new range
    setState("loading");
    fetch(`/api/analytics?range=${range}`)
      .then(async (res) => {
        if (cancelled) return;
        if (!res.ok) return setState("off");
        setData((await res.json()) as AnalyticsData);
        setState("ready");
      })
      .catch(() => !cancelled && setState("off"));
    return () => {
      cancelled = true;
    };
  }, [range]);

  const tab = RANGE_TABS.find((t) => t.key === range)!;
  const chart = useMemo(() => {
    if (!data) return [];
    const hourly = data.range === "24h";
    return data.series.map((point) => {
      const d = new Date(point.date.includes("T") ? point.date : point.date.replace(" ", "T") + "Z");
      const label = hourly
        ? d.toLocaleString("en-US", { hour: "numeric", timeZone: "Asia/Kolkata" })
        : d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
      return { key: point.date, label, values: { views: point.views, visitors: point.visitors } };
    });
  }, [data]);

  if (state === "off") {
    return (
      <div className="rounded-2xl border border-dashed border-border px-5 py-10 text-center">
        <p className="text-sm">Analytics aren&apos;t connected yet.</p>
        <p className="mt-1 text-[0.8125rem] text-muted-foreground">
          Add <code className="font-mono text-xs">UMAMI_API_KEY</code> in Vercel to show live numbers here.
        </p>
      </div>
    );
  }

  const t = data?.totals;
  const p = data?.previous ?? undefined;

  return (
    <div className={cn("space-y-10 transition-opacity duration-300", state === "loading" && data && "opacity-60")}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[0.8125rem] text-muted-foreground">
          {data?.active !== null && data?.active !== undefined && (
            <span className="inline-flex items-center gap-1.5">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#30a14e] opacity-60 motion-reduce:animate-none" />
                <span className="relative inline-flex size-2 rounded-full bg-[#30a14e]" />
              </span>
              {data.active} online now
            </span>
          )}
          {data?.sample && (
            <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-xs text-amber-700 ring-1 ring-amber-500/20 ring-inset dark:text-amber-300">
              Sample data · local preview
            </span>
          )}
        </div>
        <div role="group" aria-label="Date range" className="flex rounded-full border border-border bg-surface p-0.5">
          {RANGE_TABS.map((item) => (
            <button
              key={item.key}
              type="button"
              aria-pressed={range === item.key}
              onClick={() => {
                if (item.key === range) return;
                playSound("select", { emphasis: "subtle" });
                setRange(item.key);
              }}
              className={cn(
                "relative h-7 rounded-full px-3 font-mono text-xs transition-colors duration-150",
                range === item.key ? "text-background" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {range === item.key && (
                <motion.span
                  layoutId="range-pill"
                  className="absolute inset-0 rounded-full bg-foreground"
                  transition={{ type: "spring", stiffness: 420, damping: 36 }}
                />
              )}
              <span className="relative">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {!t ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-6 sm:[&>*:nth-child(-n+3)]:col-span-2 sm:[&>*:nth-child(n+4)]:col-span-3">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : (
        // three cards on top, two wider ones below; on phones two per row
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-6 [&>*]:min-w-0 sm:[&>*:nth-child(-n+3)]:col-span-2 sm:[&>*:nth-child(n+4)]:col-span-3">
          <MetricCard label="Views" value={t.views} context={`vs ${tab.long}`} change={change(t.views, p?.views)} />
          <MetricCard label="Visitors" value={t.visitors} context={`vs ${tab.long}`} change={change(t.visitors, p?.visitors)} />
          <MetricCard label="Visits" value={t.visits} context={`vs ${tab.long}`} change={change(t.visits, p?.visits)} />
          <MetricCard
            label="Bounce rate"
            value={Math.round(t.bounceRate * 100)}
            suffix="%"
            context="left after one page"
            change={change(t.bounceRate, p?.bounceRate)}
          />
          <MetricCard
            label="Avg. visit"
            value={Math.round(t.avgSeconds)}
            suffix="s"
            context={`vs ${tab.long}`}
            change={change(t.avgSeconds, p?.avgSeconds)}
          />
        </div>
      )}

      <section>
        <h3 className="mb-3 text-[0.8125rem] text-muted-foreground">Traffic</h3>
        <LineChart
          data={chart}
          series={[
            { key: "views", label: "Views", area: true },
            { key: "visitors", label: "Visitors" },
          ]}
          label="Views and visitors over time"
          loading={!data}
          categoryLabel={range === "24h" ? "Hour" : "Date"}
          height={220}
        />
      </section>

      <div className="grid gap-10 sm:grid-cols-2">
        <RankedList title="Top pages" rows={data?.pages} mono />
        <RankedList title="Referrers" rows={data?.referrers} empty="Mostly direct visits" />
        <RankedList
          title="Countries"
          rows={data?.countries.map((r) => ({
            ...r,
            label: `${flag(r.label)}  ${regionNames?.of(r.label.toUpperCase()) ?? r.label}`,
          }))}
        />
        <RankedList title="Browsers" rows={data?.browsers} />
      </div>

      <section>
        <h3 className="mb-3 text-[0.8125rem] text-muted-foreground">Devices</h3>
        <DonutChart
          data={(data?.devices ?? []).map((d) => ({
            key: d.label,
            label: d.label.charAt(0).toUpperCase() + d.label.slice(1),
            value: d.value,
          }))}
          label="Visitors by device"
          unit="visitors"
          totalLabel="Visitors"
          size={176}
          thickness={20}
        />
      </section>
    </div>
  );
}

function RankedList({
  title,
  rows,
  mono,
  empty = "No data yet",
}: {
  title: string;
  rows: Ranked[] | undefined;
  mono?: boolean;
  empty?: string;
}) {
  const reduced = useReducedMotion();
  const max = Math.max(1, ...(rows ?? []).map((r) => r.value));

  return (
    <section className="min-w-0">
      <div className="mb-2 flex items-baseline justify-between text-[0.8125rem] text-muted-foreground">
        <h3>{title}</h3>
        <span className="text-xs">Visitors</span>
      </div>
      {!rows ? (
        <div className="space-y-1.5">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-8 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <p className="py-3 text-[0.8125rem] text-faint">{empty}</p>
      ) : (
        <ol className="space-y-1">
          {rows.slice(0, 6).map((row, i) => (
            <li key={row.label} className="relative flex h-8 items-center justify-between gap-3 overflow-hidden rounded-lg px-2.5 text-[0.8125rem]">
              <motion.span
                aria-hidden
                className="absolute inset-y-0 left-0 rounded-lg bg-[#1d9bf0]/10 dark:bg-[#1d9bf0]/15"
                initial={reduced ? false : { width: 0 }}
                animate={{ width: `${(row.value / max) * 100}%` }}
                transition={{ duration: 0.6, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }}
              />
              <span className={cn("relative min-w-0 truncate", mono && "font-mono text-xs")}>{row.label}</span>
              <span className="relative shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
                {grouped.format(row.value)}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
