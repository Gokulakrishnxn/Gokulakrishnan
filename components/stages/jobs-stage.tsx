"use client";

import { AnimatePresence, motion } from "motion/react";
import { Stageshow } from "@/components/stageshow/stageshow";

// Jobs demo: the India Job Market Visualizer's treemap, recoloured by each lens.
// Figures are real, from the project's india/site/data.json (13 of its 367 occupations).

type Lens = "pay" | "growth" | "education" | "exposure";
type S = { lens: Lens; hover: string | null };

type Job = {
  id: string;
  title: string;
  jobs: number;
  pay: number;
  outlook: number;
  outlookDesc: string;
  education: string;
  exposure: number;
};

const JOBS: Job[] = [
  { id: "cultivators", title: "Cultivators", jobs: 121588635, pay: 127478, outlook: -4, outlookDesc: "Decline", education: "Below Secondary", exposure: 1 },
  { id: "agri", title: "Agricultural Labourers", jobs: 53662177, pay: 107100, outlook: -4, outlookDesc: "Decline", education: "Below Secondary", exposure: 1 },
  { id: "sales", title: "Sales Workers", jobs: 11498525, pay: 140429, outlook: 8, outlookDesc: "Faster than average", education: "Secondary", exposure: 4 },
  { id: "teachers", title: "Primary School Teachers", jobs: 6116908, pay: 472243, outlook: 6, outlookDesc: "Average", education: "Graduate", exposure: 4 },
  { id: "demo", title: "Sales Demonstrators", jobs: 5749262, pay: 140429, outlook: 8, outlookDesc: "Faster than average", education: "Higher Secondary", exposure: 3 },
  { id: "ceo", title: "Managing Directors & CEOs", jobs: 5138465, pay: 1444565, outlook: 12, outlookDesc: "Faster than average", education: "Postgraduate or higher", exposure: 4 },
  { id: "brick", title: "Bricklayers", jobs: 4643184, pay: 137700, outlook: 12, outlookDesc: "Faster than average", education: "Below Secondary", exposure: 1 },
  { id: "tailors", title: "Tailors & Dressmakers", jobs: 4542375, pay: 111544, outlook: 5, outlookDesc: "Average", education: "Below Secondary", exposure: 1 },
  { id: "drivers", title: "Car, Taxi & Van Drivers", jobs: 4218998, pay: 143413, outlook: 12, outlookDesc: "Faster than average", education: "Below Secondary", exposure: 3 },
  { id: "construction", title: "Construction Labourers", jobs: 4060333, pay: 122400, outlook: 12, outlookDesc: "Faster than average", education: "Below Secondary", exposure: 1 },
  { id: "supervisors", title: "Shop Supervisors", jobs: 3833735, pay: 193090, outlook: 12, outlookDesc: "Faster than average", education: "Higher Secondary", exposure: 4 },
  { id: "software", title: "Software Developers", jobs: 652846, pay: 1073280, outlook: 18, outlookDesc: "Much faster than average", education: "Graduate", exposure: 9 },
  { id: "accountants", title: "Accountants", jobs: 394902, pay: 601037, outlook: 12, outlookDesc: "Faster than average", education: "Graduate", exposure: 7 },
];

// ranges across all 367 occupations in the dataset
const PAY_MIN = 76802;
const PAY_MAX = 1444565;
const EDU = ["Below Secondary", "Secondary", "Higher Secondary", "Diploma/ITI", "Graduate", "Postgraduate or higher"];

// --- squarified treemap -----------------------------------------------------------------
type Rect = { x: number; y: number; w: number; h: number };
function squarify(values: number[], box: Rect): Rect[] {
  const total = values.reduce((a, b) => a + b, 0);
  const scale = (box.w * box.h) / total;
  const areas = values.map((v) => v * scale);
  const out: Rect[] = [];
  let rest = { ...box };
  let i = 0;
  const worst = (row: number[], side: number) => {
    const s = row.reduce((a, b) => a + b, 0);
    return Math.max(...row.map((r) => Math.max((side * side * r) / (s * s), (s * s) / (side * side * r))));
  };
  while (i < areas.length) {
    const side = Math.min(rest.w, rest.h);
    const row = [areas[i]];
    i++;
    while (i < areas.length && worst([...row, areas[i]], side) <= worst(row, side)) {
      row.push(areas[i]);
      i++;
    }
    const s = row.reduce((a, b) => a + b, 0);
    if (rest.w >= rest.h) {
      const w = s / rest.h;
      let y = rest.y;
      for (const r of row) {
        const h = r / w;
        out.push({ x: rest.x, y, w, h });
        y += h;
      }
      rest = { x: rest.x + w, y: rest.y, w: rest.w - w, h: rest.h };
    } else {
      const h = s / rest.w;
      let x = rest.x;
      for (const r of row) {
        const w = r / h;
        out.push({ x, y: rest.y, w, h });
        x += w;
      }
      rest = { x: rest.x, y: rest.y + h, w: rest.w, h: rest.h - h };
    }
  }
  return out;
}

const MAP = { x: 20, y: 0, w: 860, h: 372 };
const RECTS = squarify(JOBS.map((j) => j.jobs), MAP);

// --- colour ------------------------------------------------------------------------------
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
function mix(a: string, b: string, t: number) {
  const [x, y] = [hex(a), hex(b)];
  const k = Math.max(0, Math.min(1, t));
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(",")})`;
}
function colour(job: Job, lens: Lens) {
  switch (lens) {
    case "pay":
      return mix("#123524", "#4ade80", Math.log(job.pay / PAY_MIN) / Math.log(PAY_MAX / PAY_MIN));
    case "growth":
      return job.outlook < 0 ? mix("#2b2b31", "#ef4444", -job.outlook / 8) : mix("#2b2b31", "#22c55e", job.outlook / 18);
    case "education":
      return mix("#1e293b", "#60a5fa", EDU.indexOf(job.education) / (EDU.length - 1));
    case "exposure":
      return mix("#2a1f45", "#f0abfc", (job.exposure - 1) / 8);
  }
}

const LENSES: { id: Lens; label: string }[] = [
  { id: "pay", label: "Pay" },
  { id: "growth", label: "Growth" },
  { id: "education", label: "Education" },
  { id: "exposure", label: "AI exposure" },
];
const LEGEND: Record<Lens, [string, string]> = {
  pay: ["₹77K / yr", "₹14.4L / yr"],
  growth: ["Decline", "Much faster than average"],
  education: ["Below Secondary", "Postgraduate"],
  exposure: ["Low (1)", "High (9)"],
};

const workers = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : `${Math.round(n / 1e3)}K`);
const rupees = (n: number) => (n >= 1e5 ? `₹${(n / 1e5).toFixed(2)}L` : `₹${Math.round(n / 1e3)}K`);

const INITIAL: S = { lens: "pay", hover: null };
const STILL: S = { lens: "exposure", hover: "software" };

export function JobsStage() {
  return (
    <Stageshow<S>
      initial={INITIAL}
      still={STILL}
      caption="Real figures from the project's data: 13 of 367 occupations, sized by workers, coloured by each lens in turn."
      background="radial-gradient(ellipse 70% 60% at 15% 20%,#1d3b5c 0,transparent 70%),radial-gradient(ellipse 60% 60% at 85% 85%,#3a2a5c 0,transparent 70%),linear-gradient(160deg,#10141c,#0e1016)"
      pan={(v) => (v.lens === "exposure" || v.lens === "education" ? 440 : 40)}
      script={async (a) => {
        await a.wait(800);
        await a.move({ at: "tile-cultivators" });
        await a.set({ hover: "cultivators" });
        await a.wait(1900);
        await a.click({ at: "lens-growth" }, { lens: "growth", hover: null });
        await a.wait(900);
        await a.move({ at: "tile-drivers" });
        await a.set({ hover: "drivers" });
        await a.wait(1700);
        await a.click({ at: "lens-education" }, { lens: "education", hover: null });
        await a.wait(1400);
        await a.click({ at: "lens-exposure" }, { lens: "exposure", hover: null });
        await a.wait(700);
        await a.move({ at: "tile-software" });
        await a.set({ hover: "software" });
        await a.wait(2000);
        await a.click({ at: "lens-pay" }, { lens: "pay", hover: null });
        await a.wait(600);
      }}
    >
      {(v) => {
        const hovered = JOBS.findIndex((j) => j.id === v.hover);
        const hr = hovered >= 0 ? RECTS[hovered] : null;
        const hj = hovered >= 0 ? JOBS[hovered] : null;
        return (
          <div
            style={{ position: "absolute", left: 30, top: 30, width: 900, height: 540, borderRadius: 16, overflow: "hidden", background: "#0b0d12", boxShadow: "0 30px 80px -24px #000c, 0 0 0 .5px #ffffff1f" }}
          >
            {/* browser chrome */}
            <div style={{ display: "flex", alignItems: "center", gap: 7, height: 36, padding: "0 14px", background: "#15171d", borderBottom: "1px solid #ffffff10" }}>
              <i style={{ width: 11, height: 11, borderRadius: 9, background: "#ff5f57" }} />
              <i style={{ width: 11, height: 11, borderRadius: 9, background: "#febc2e" }} />
              <i style={{ width: 11, height: 11, borderRadius: 9, background: "#28c840" }} />
              <span style={{ margin: "0 auto", padding: "3px 60px", borderRadius: 7, background: "#ffffff0d", fontSize: 11.5, color: "#9ca3af" }}>localhost:8001</span>
            </div>

            {/* header + lens switcher */}
            <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", padding: "16px 20px 12px" }}>
              <div>
                <div style={{ fontSize: 17, fontWeight: 700, letterSpacing: "-0.02em" }}>India Job Market Visualizer</div>
                <div style={{ fontSize: 12, color: "#8b919e", marginTop: 2 }}>367 occupations · 362.5M workers · tile size = workers</div>
              </div>
              <div style={{ display: "flex", gap: 2, padding: 3, borderRadius: 10, background: "#ffffff0f", fontSize: 12.5 }}>
                {LENSES.map((l) => (
                  <span
                    key={l.id}
                    data-at={`lens-${l.id}`}
                    style={{ padding: "6px 12px", borderRadius: 8, color: v.lens === l.id ? "#0b0d12" : "#c4c8d0", background: v.lens === l.id ? "#f2f4f7" : "transparent", fontWeight: v.lens === l.id ? 650 : 450, transition: "background .25s, color .25s" }}
                  >
                    {l.label}
                  </span>
                ))}
              </div>
            </div>

            {/* treemap */}
            <div style={{ position: "relative", height: MAP.h }}>
              {JOBS.map((job, i) => {
                const r = RECTS[i];
                const big = r.w > 120 && r.h > 50;
                return (
                  <div
                    key={job.id}
                    data-at={`tile-${job.id}`}
                    style={{
                      position: "absolute",
                      left: r.x + 1,
                      top: r.y + 1,
                      width: Math.max(0, r.w - 2),
                      height: Math.max(0, r.h - 2),
                      borderRadius: 4,
                      background: colour(job, v.lens),
                      transition: "background .6s cubic-bezier(.3,0,.2,1)",
                      outline: v.hover === job.id ? "2px solid #fff" : "none",
                      outlineOffset: -2,
                      padding: big ? "8px 10px" : 0,
                      overflow: "hidden",
                      fontSize: 12,
                      lineHeight: 1.3,
                      color: "#fff",
                      textShadow: "0 1px 2px #0008",
                    }}
                  >
                    {big && (
                      <>
                        <div style={{ fontWeight: 650 }}>{job.title}</div>
                        <div style={{ opacity: 0.8, fontSize: 11 }}>{workers(job.jobs)} workers</div>
                      </>
                    )}
                  </div>
                );
              })}

              {/* tooltip */}
              <AnimatePresence>
                {hr && hj && (
                  <motion.div
                    key={hj.id}
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.18 }}
                    style={{
                      position: "absolute",
                      left: Math.min(Math.max(hr.x + hr.w / 2 - 120, 24), MAP.w - 240 + 12),
                      top: Math.min(hr.y + hr.h / 2 + 18, MAP.h - 150),
                      width: 240,
                      padding: "11px 13px",
                      borderRadius: 12,
                      background: "#f8f9fb",
                      color: "#14161c",
                      fontSize: 12.5,
                      lineHeight: 1.5,
                      boxShadow: "0 18px 40px -12px #000c",
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 4 }}>{hj.title}</div>
                    <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "1px 10px", color: "#4b5160" }}>
                      <span>Workers</span><b style={{ color: "#14161c", fontWeight: 600 }}>{workers(hj.jobs)}</b>
                      <span>Est. pay</span><b style={{ color: "#14161c", fontWeight: 600 }}>{rupees(hj.pay)} / yr</b>
                      <span>Outlook</span><b style={{ color: "#14161c", fontWeight: 600 }}>{hj.outlookDesc}</b>
                      <span>Education</span><b style={{ color: "#14161c", fontWeight: 600 }}>{hj.education}</b>
                      <span>AI exposure</span><b style={{ color: "#14161c", fontWeight: 600 }}>{hj.exposure} / 10</b>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* legend */}
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 20px", fontSize: 11.5, color: "#8b919e" }}>
              <span>{LEGEND[v.lens][0]}</span>
              <span
                style={{
                  width: 180,
                  height: 8,
                  borderRadius: 9,
                  background:
                    v.lens === "growth"
                      ? "linear-gradient(90deg,#ef4444,#2b2b31,#22c55e)"
                      : `linear-gradient(90deg,${colour({ ...JOBS[0], pay: PAY_MIN, education: EDU[0], exposure: 1 }, v.lens)},${colour({ ...JOBS[0], pay: PAY_MAX, education: EDU[5], exposure: 9 }, v.lens)})`,
                }}
              />
              <span>{LEGEND[v.lens][1]}</span>
              <span style={{ flex: 1 }} />
              <span>Growth and AI exposure are LLM estimates</span>
            </div>
          </div>
        );
      }}
    </Stageshow>
  );
}
