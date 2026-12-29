"use client";

import { useMemo, useState } from "react";
import { EDU, JOBS, type Job } from "@/content/jobs-data";
import { Bento, Stage, useBeats } from "../stage";
import "./base.css";
import "./jobs.css";

const W = 550, H = 247;
type Lens = "pay" | "growth" | "edu" | "ai";
type Tile = Job & { x: number; y: number; w: number; h: number };

/** Squarified treemap: keeps each tile as close to a square as the row allows. */
function layout(items: Job[]): Tile[] {
  const total = items.reduce((n, d) => n + d.jobs, 0);
  const area = (d: Job) => (d.jobs / total) * W * H;
  const out: Tile[] = [];
  let x = 0, y = 0, w = W, h = H, rest = items;
  while (rest.length) {
    const side = Math.min(w, h);
    let best = Infinity, n = 0, sum = 0;
    for (let i = 0; i < rest.length; i++) {
      const s = sum + area(rest[i]);
      const t = s / side;
      const worst = Math.max(...rest.slice(0, i + 1).map((d) => { const l = area(d) / t; return Math.max(l / t, t / l); }));
      if (worst > best) break;
      best = worst; n = i + 1; sum = s;
    }
    const t = sum / side;
    let at = 0;
    for (const d of rest.slice(0, n)) {
      const l = area(d) / t;
      out.push(w >= h ? { ...d, x, y: y + at, w: t, h: l } : { ...d, x: x + at, y, w: l, h: t });
      at += l;
    }
    if (w >= h) { x += t; w -= t; } else { y += t; h -= t; }
    rest = rest.slice(n);
  }
  return out;
}

const BLUE = ["#dfe9fb", "#b5cdf8", "#7fa8f2", "#3f74dd", "#1c479f"];
const step = (v: number, cuts: number[]) => cuts.filter((c) => v >= c).length;
const money = (n: number) => n >= 1e5 ? `₹${(n / 1e5).toFixed(1)}L` : `₹${Math.round(n / 1e3)}K`;
const people = (n: number) => `${(n / 1e6).toFixed(1)}M`;

const LENS: Record<Lens, { label: string; color: (d: Job) => string; value: (d: Job) => string; ends: [string, string]; ramp: string[] }> = {
  pay: { label: "Pay", color: (d) => BLUE[step(d.pay, [110e3, 135e3, 190e3, 400e3])], value: (d) => `${money(d.pay)} a year`, ends: ["Lower", "Higher"], ramp: BLUE },
  growth: { label: "Growth", color: (d) => ["#cf6a2c", "#efb793", "#e8e6e1", "#a7c3f3", "#3f74dd"][step(d.growth, [-4.5, -1, 3, 9])], value: (d) => `${d.growth > 0 ? "+" : d.growth < 0 ? "−" : ""}${Math.abs(d.growth)}%, estimated`, ends: ["Shrinking", "Growing"], ramp: ["#cf6a2c", "#efb793", "#e8e6e1", "#a7c3f3", "#3f74dd"] },
  edu: { label: "Education", color: (d) => BLUE[Math.min(4, d.edu)], value: (d) => EDU[d.edu], ends: ["Below secondary", "Postgraduate"], ramp: BLUE },
  ai: { label: "AI exposure", color: (d) => BLUE[step(d.ai, [2, 3, 4, 7])], value: (d) => `${d.ai} of 10, estimated`, ends: ["Less", "More"], ramp: BLUE },
};
const KEYS = Object.keys(LENS) as Lens[];
const DARK = new Set(["#3f74dd", "#1c479f", "#cf6a2c"]);

function Hero() {
  const tiles = useMemo(() => layout(JOBS), []);
  const [picked, setPicked] = useState<Lens | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const b = useBeats([3200, 3200, 3200, 3200], 0, picked !== null || over !== null);
  const key = picked ?? KEYS[b];
  const lens = LENS[key];
  const tip = over === null ? null : tiles[over];
  return (
    <div className="jb-map">
      <div className="jb-bar">
        {KEYS.map((k) => <button key={k} type="button" aria-pressed={k === key} onClick={() => setPicked(k)}>{LENS[k].label}</button>)}
        <span className="jb-legend">{lens.ends[0]}{lens.ramp.map((c, i) => <i key={i} style={{ background: c }} />)}{lens.ends[1]}</span>
      </div>
      <div className="jb-tiles" onPointerLeave={() => setOver(null)}>
        {tiles.map((t, i) => {
          const fill = lens.color(t);
          return (
            <div key={t.name} tabIndex={0} role="img" aria-label={`${t.name}, ${people(t.jobs)} workers, ${lens.value(t)}`} onPointerEnter={() => setOver(i)} onFocus={() => setOver(i)} onBlur={() => setOver(null)} style={{ left: t.x, top: t.y, width: t.w - 2, height: t.h - 2, background: fill, color: DARK.has(fill) ? "#fff" : "#16233f", transitionDelay: `${t.x * 0.5}ms` }}>
              {t.w > 74 && t.h > 40 && <b>{t.name}</b>}
              {t.w > 110 && t.h > 60 && <span>{people(t.jobs)} workers</span>}
            </div>
          );
        })}
        {tip && <p className="jb-tip" style={{ left: Math.min(W - 190, Math.max(6, tip.x + tip.w / 2 - 92)), top: tip.y + tip.h / 2 > 130 ? Math.max(6, tip.y - 66) : Math.min(H - 70, tip.y + tip.h + 6) }}><b>{tip.name}</b>{people(tip.jobs)} workers<br />{lens.value(tip)}</p>}
      </div>
    </div>
  );
}

function Range() {
  return <div className="jb-range"><p>Lowest and highest average pay</p><i /><div><b>₹77K</b><b>₹14.4L</b></div></div>;
}

const LAYERS = [["Occupations", 1], ["Workers", 1], ["Pay", 0.5], ["Growth", 0], ["AI exposure", 0]] as const;
function Layers() {
  return <div className="jb-layers">{LAYERS.map(([l, o]) => <span key={l}>{l}<i data-o={o} /></span>)}<em><i data-o="1" />official<i data-o="0" />estimated</em></div>;
}

export function JobsDemo() {
  return (
    <Bento layout="d" caption="The 16 largest named occupations out of 367. Tile size is the number of workers.">
      <Stage w={550} h={309} interactive className="jb hero" label="A treemap of India's largest occupations. Choose pay, growth, education or AI exposure."><Hero /></Stage>
      <Stage w={271} h={176} className="jb range" label="Average pay runs from 77 thousand to 14.4 lakh rupees a year."><Range /></Stage>
      <Stage w={271} h={176} className="jb layers" label="Occupations and workers are official figures. Pay is partly estimated. Growth and AI exposure are estimated."><Layers /></Stage>
    </Bento>
  );
}
