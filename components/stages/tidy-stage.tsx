"use client";

import { AnimatePresence, motion } from "motion/react";
import { Stageshow } from "@/components/stageshow/stageshow";

// Tidy demo: Smart Scan finds junk, the total counts up across the result cards, then
// Clean moves it to the Trash. Ends back on the idle Scan button so the loop is seamless.

type Phase = "idle" | "scanning" | "results" | "cleaning" | "done";
type S = {
  phase: Phase;
  status: number; // index into STATUS while scanning
  found: number; // MB found so far (counts up)
  freed: number; // MB freed so far (counts up)
};

const TOTAL = 4820; // MB of junk in the demo
const STATUS = [
  "Scanning user cache files…",
  "Scanning log files…",
  "Scanning Xcode junk…",
  "Scanning developer caches…",
  "Measuring Trash…",
];

const VIOLET = "#a855f7";
const INITIAL: S = { phase: "idle", status: 0, found: 0, freed: 0 };
const STILL: S = { phase: "results", status: 0, found: TOTAL, freed: 0 };

const SIDEBAR: [string, string, string][] = [
  ["Smart Scan", "#a855f7", "✦"],
  ["System Junk", "#ec4899", "◍"],
  ["Large & Old Files", "#f59e0b", "▤"],
  ["Duplicates", "#eab308", "❏"],
  ["Trash", "#22c55e", "⌫"],
  ["Uninstaller", "#3b82f6", "⊠"],
  ["Startup Items", "#6366f1", "⏻"],
  ["Performance", "#14b8a6", "◔"],
];

const bytes = (mb: number) => (mb >= 1000 ? `${(mb / 1000).toFixed(2)} GB` : `${Math.round(mb)} MB`);

/** Rotating rings, orbiting sparks and a glowing core: the scanning orb. */
function Orb() {
  return (
    <div style={{ position: "relative", width: 150, height: 150 }}>
      <div style={{ position: "absolute", inset: -20, borderRadius: 999, background: `radial-gradient(circle, ${VIOLET}55, transparent 65%)` }} />
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
        style={{ position: "absolute", inset: 8, borderRadius: 999, background: `conic-gradient(from 0deg, transparent 0 25%, ${VIOLET} 70%, #fff 72%, transparent 73%)`, WebkitMask: "radial-gradient(circle, transparent 62%, #000 63%)", mask: "radial-gradient(circle, transparent 62%, #000 63%)" }}
      />
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        style={{ position: "absolute", inset: 28, borderRadius: 999, border: `2px dotted ${VIOLET}aa` }}
      />
      {Array.from({ length: 6 }, (_, i) => (
        <motion.div
          key={i}
          animate={{ rotate: 360 }}
          transition={{ duration: 2.2 + (i % 3) * 0.6, repeat: Infinity, ease: "linear", delay: -i * 0.5 }}
          style={{ position: "absolute", inset: 14 + (i % 2) * 10 }}
        >
          <span style={{ position: "absolute", top: 0, left: "50%", width: i % 2 ? 4 : 6, height: i % 2 ? 4 : 6, borderRadius: 9, background: i % 2 ? VIOLET : "#fff", boxShadow: `0 0 8px ${VIOLET}` }} />
        </motion.div>
      ))}
      <motion.div
        animate={{ scale: [1, 1.06, 1] }}
        transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
        style={{ position: "absolute", inset: 46, borderRadius: 999, display: "grid", placeItems: "center", color: "#fff", fontSize: 22, background: `linear-gradient(135deg, ${VIOLET}, #7c3aed)`, boxShadow: `0 0 26px ${VIOLET}`, border: "1.5px solid #ffffff55" }}
      >
        ✦
      </motion.div>
    </div>
  );
}

/** Confetti that flies out once when cleaning finishes. */
function Burst() {
  const colors = [VIOLET, "#fff", "#f472b6", "#facc15", "#5eead4"];
  return (
    <div style={{ position: "absolute", left: "50%", top: "50%" }}>
      {Array.from({ length: 22 }, (_, i) => {
        const a = (i / 22) * Math.PI * 2;
        const d = 70 + ((i * 37) % 60);
        return (
          <motion.span
            key={i}
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
            animate={{ x: Math.cos(a) * d, y: Math.sin(a) * d + 20, opacity: 0, rotate: 360 }}
            transition={{ duration: 1.3, ease: "easeOut" }}
            style={{ position: "absolute", width: 6, height: 9, borderRadius: 2, background: colors[i % colors.length] }}
          />
        );
      })}
    </div>
  );
}

function Card({ label, value, caption, tint, glyph }: { label: string; value: string; caption: string; tint: string; glyph: string }) {
  return (
    <div style={{ flex: 1, padding: 14, borderRadius: 14, background: "#ffffff0d", boxShadow: "0 0 0 .5px #ffffff1a", display: "flex", flexDirection: "column", gap: 6 }}>
      <span style={{ width: 28, height: 28, borderRadius: 8, display: "grid", placeItems: "center", color: "#fff", fontSize: 14, background: tint, boxShadow: `0 4px 12px -4px ${tint}` }}>{glyph}</span>
      <span style={{ fontSize: 12.5, fontWeight: 650, color: "#e6e6ee" }}>{label}</span>
      <span style={{ fontSize: 19, fontWeight: 650, fontVariantNumeric: "tabular-nums" }}>{value}</span>
      <span style={{ fontSize: 10.5, color: "#9a9aab" }}>{caption}</span>
    </div>
  );
}

export function TidyStage() {
  return (
    <Stageshow<S>
      initial={INITIAL}
      still={STILL}
      caption="Smart Scan finds caches, logs and developer junk, then Clean moves it all to the Trash so nothing is lost by mistake."
      background="radial-gradient(ellipse 65% 60% at 80% 15%,#6d28d9 0,transparent 70%),radial-gradient(ellipse 60% 55% at 10% 90%,#9d174d 0,transparent 70%),linear-gradient(160deg,#1a1326,#0f0f17)"
      // on phones, frame the main panel (centred at x=580) rather than the sidebar
      pan={() => 340}
      script={async (a) => {
        await a.wait(800);
        await a.click({ at: "scan" });
        await a.set({ phase: "scanning", status: 0 });
        for (let i = 1; i < STATUS.length; i++) {
          await a.wait(650);
          await a.set({ status: i });
        }
        await a.wait(600);
        await a.set({ phase: "results", found: 0 });
        // count the junk up
        for (let n = 0; n <= 24; n++) {
          await a.set({ found: (TOTAL * n) / 24 });
          await a.wait(30);
        }
        await a.wait(1300);
        await a.click({ at: "clean" });
        await a.set({ phase: "cleaning" });
        await a.wait(1200);
        await a.set({ phase: "done", freed: 0 });
        for (let n = 0; n <= 20; n++) {
          await a.set({ freed: (TOTAL * n) / 20 });
          await a.wait(30);
        }
        await a.wait(1900);
        await a.set({ phase: "idle", status: 0, found: 0, freed: 0 });
        await a.wait(600);
      }}
    >
      {(v) => (
        <>
          {/* menu bar */}
          <div style={{ position: "absolute", inset: "0 0 auto", height: 30, display: "flex", alignItems: "center", gap: 18, padding: "0 28px", fontSize: 13, color: "#ffffffde", background: "#0d0f1680", backdropFilter: "blur(20px)" }}>
            <span style={{ fontWeight: 650 }}>Tidy</span>
            <span>File</span>
            <span>Edit</span>
            <span>Window</span>
            <span style={{ flex: 1 }} />
            <span style={{ color: VIOLET }}>✦</span>
            <span>Tue 9:41</span>
          </div>

          {/* window */}
          <div style={{ position: "absolute", left: 90, top: 60, width: 780, height: 470, borderRadius: 16, overflow: "hidden", display: "flex", color: "#f3f3f7", background: "#1b1a22", boxShadow: "0 30px 80px -24px #000d, 0 0 0 .5px #ffffff26" }}>
            {/* sidebar */}
            <div style={{ width: 200, padding: "14px 10px", background: "#16151c", borderRight: "1px solid #ffffff0f", display: "flex", flexDirection: "column", gap: 3 }}>
              <div style={{ display: "flex", gap: 7, padding: "0 6px 14px" }}>
                <i style={{ width: 11, height: 11, borderRadius: 9, background: "#ff5f57" }} />
                <i style={{ width: 11, height: 11, borderRadius: 9, background: "#febc2e" }} />
                <i style={{ width: 11, height: 11, borderRadius: 9, background: "#28c840" }} />
              </div>
              {SIDEBAR.map(([name, tint, glyph], i) => (
                <div key={name} style={{ display: "flex", alignItems: "center", gap: 9, padding: "6px 9px", borderRadius: 8, fontSize: 12.5, background: i === 0 ? "#3b82f6" : undefined, color: i === 0 ? "#fff" : "#d4d4de" }}>
                  <span style={{ width: 16, textAlign: "center", color: i === 0 ? "#fff" : tint }}>{glyph}</span>
                  {name}
                </div>
              ))}
            </div>

            {/* detail */}
            <div style={{ position: "relative", flex: 1, background: `radial-gradient(ellipse 80% 70% at 100% 0%, ${VIOLET}38, transparent 70%), #1b1a22` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "22px 26px 0" }}>
                <span style={{ width: 40, height: 40, borderRadius: 11, display: "grid", placeItems: "center", fontSize: 19, color: "#fff", background: `linear-gradient(135deg, ${VIOLET}, #7c3aed)`, boxShadow: `0 6px 18px -6px ${VIOLET}` }}>✦</span>
                <div>
                  <div style={{ fontSize: 17, fontWeight: 650 }}>Smart Scan</div>
                  <div style={{ fontSize: 11.5, color: "#a1a1b5" }}>One click to find junk, check the Trash and review system health.</div>
                </div>
              </div>

              <AnimatePresence mode="wait">
                {v.phase === "idle" && (
                  <motion.div key="idle" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} style={{ position: "absolute", inset: "80px 0 0", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22 }}>
                    <div style={{ position: "relative", width: 150, height: 150 }}>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
                        style={{ position: "absolute", inset: -12, borderRadius: 999, background: `conic-gradient(${VIOLET}, #fff9, ${VIOLET}33, ${VIOLET})`, WebkitMask: "radial-gradient(circle, transparent 69%, #000 70%)", mask: "radial-gradient(circle, transparent 69%, #000 70%)" }}
                      />
                      <motion.div
                        animate={{ scale: [1, 1.18], opacity: [0.7, 0] }}
                        transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
                        style={{ position: "absolute", inset: -12, borderRadius: 999, border: `1px solid ${VIOLET}` }}
                      />
                      <div data-at="scan" style={{ position: "absolute", inset: 0, borderRadius: 999, display: "grid", placeItems: "center", fontSize: 19, fontWeight: 650, color: "#fff", background: `linear-gradient(${VIOLET}cc, ${VIOLET})`, boxShadow: `0 10px 30px -6px ${VIOLET}aa`, border: "2px solid #ffffff55" }}>
                        Scan
                      </div>
                    </div>
                    <div style={{ fontSize: 12, color: "#a1a1b5", textAlign: "center", maxWidth: 320 }}>Nothing is removed until you review it.</div>
                  </motion.div>
                )}

                {(v.phase === "scanning" || v.phase === "cleaning") && (
                  <motion.div key="busy" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} style={{ position: "absolute", inset: "80px 0 0", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22 }}>
                    <Orb />
                    <AnimatePresence mode="wait">
                      <motion.div key={v.phase === "cleaning" ? "c" : v.status} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.2 }} style={{ fontSize: 12.5, color: "#b9b9c9" }}>
                        {v.phase === "cleaning" ? "Moving junk to the Trash…" : STATUS[v.status]}
                      </motion.div>
                    </AnimatePresence>
                  </motion.div>
                )}

                {v.phase === "results" && (
                  <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} style={{ position: "absolute", inset: "80px 26px 0", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
                    <div style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 44, fontWeight: 750, letterSpacing: -1, fontVariantNumeric: "tabular-nums", backgroundImage: `linear-gradient(#fff, ${VIOLET})`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{bytes(v.found)}</div>
                      <div style={{ fontSize: 12, color: "#a1a1b5" }}>of junk ready to clean</div>
                    </div>
                    <div style={{ display: "flex", gap: 12, width: "100%" }}>
                      {[
                        { label: "System Junk", value: bytes(v.found), caption: "38 items found", tint: "#ec4899", glyph: "◍" },
                        { label: "Trash", value: "1.20 GB", caption: "214 items in Trash", tint: "#22c55e", glyph: "⌫" },
                        { label: "Performance", value: "62% RAM", caption: "86.4 GB free on disk", tint: "#14b8a6", glyph: "◔" },
                      ].map((c, i) => (
                        <motion.div key={c.label} style={{ flex: 1, display: "flex" }} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 300, damping: 24, delay: 0.08 * i }}>
                          <Card {...c} />
                        </motion.div>
                      ))}
                    </div>
                    <div style={{ display: "flex", gap: 10 }}>
                      <span style={{ padding: "7px 14px", borderRadius: 8, fontSize: 12.5, background: "#ffffff14" }}>Review Details</span>
                      <span data-at="clean" style={{ padding: "7px 26px", borderRadius: 8, fontSize: 12.5, fontWeight: 650, background: VIOLET, boxShadow: `0 6px 16px -6px ${VIOLET}` }}>Clean</span>
                    </div>
                  </motion.div>
                )}

                {v.phase === "done" && (
                  <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} style={{ position: "absolute", inset: "80px 0 0", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
                    <div style={{ position: "relative", width: 120, height: 120, display: "grid", placeItems: "center" }}>
                      <Burst />
                      <motion.div
                        initial={{ scale: 0.3, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 380, damping: 14 }}
                        style={{ width: 74, height: 74, borderRadius: 999, display: "grid", placeItems: "center", fontSize: 38, color: "#fff", background: VIOLET, boxShadow: `0 0 34px ${VIOLET}88` }}
                      >
                        ✓
                      </motion.div>
                    </div>
                    <div style={{ fontSize: 24, fontWeight: 650, fontVariantNumeric: "tabular-nums" }}>{bytes(v.freed)} cleaned</div>
                    <div style={{ fontSize: 12, color: "#a1a1b5" }}>Moved to the Trash. Empty it to free the space.</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </>
      )}
    </Stageshow>
  );
}
