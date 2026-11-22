"use client";

import { AnimatePresence, motion } from "motion/react";
import { Stageshow } from "@/components/stageshow/stageshow";

// Finlio demo: one view of a (sample) portfolio, the morning brief arriving before the
// market opens, and a tap on a holding to see why it might move today.

type S = {
  toast: boolean;
  brief: boolean;
  typed: number;
  focus: string | null;
  why: boolean;
};

const HOLDINGS = [
  { id: "nifty", name: "Nifty 50 index fund", kind: "Mutual fund", value: "₹6,20,400", share: "34%" },
  { id: "hdfc", name: "HDFC Bank", kind: "Stock", value: "₹2,85,100", share: "15%" },
  { id: "tcs", name: "TCS", kind: "Stock", value: "₹1,10,600", share: "6%" },
  { id: "gold", name: "Gold ETF", kind: "ETF", value: "₹1,48,000", share: "8%" },
  { id: "epf", name: "EPF", kind: "Retirement", value: "₹4,02,200", share: "22%" },
  { id: "cash", name: "Savings", kind: "Bank", value: "₹2,76,000", share: "15%" },
];

const BRIEF = [
  "Markets open in 30 minutes.",
  "IT stocks may start lower after a weak night for US tech. That touches TCS, about 6% of what you own.",
  "Your ₹10,000 SIP goes out on Friday. Savings covers it.",
];
const BRIEF_LEN = BRIEF.join("").length;

const INITIAL: S = { toast: false, brief: false, typed: 0, focus: null, why: false };
const STILL: S = { toast: false, brief: true, typed: BRIEF_LEN, focus: "tcs", why: true };

const ACCENT = "#22c55e";

export function FinlioStage() {
  return (
    <Stageshow<S>
      initial={INITIAL}
      still={STILL}
      caption="Sample portfolio. The morning brief arrives before the market opens; tap a holding to see why it might move."
      background="radial-gradient(ellipse 70% 60% at 15% 20%,#1f4d3a 0,transparent 70%),radial-gradient(ellipse 60% 60% at 90% 85%,#2c3a63 0,transparent 70%),linear-gradient(160deg,#121a17,#101318)"
      pan={(v) => (v.brief ? 470 : 30)}
      script={async (a) => {
        await a.wait(900);
        // the brief lands
        await a.set({ toast: true });
        await a.wait(1100);
        await a.click({ at: "toast" }, { toast: false, brief: true });
        await a.wait(400);
        // it reads itself out, a few characters at a time
        for (let n = 0; n <= BRIEF_LEN; n += 5) {
          await a.set({ typed: n });
          await a.wait(22);
        }
        await a.set({ typed: BRIEF_LEN });
        await a.wait(900);
        // why might TCS move?
        await a.click({ at: "row-tcs" }, { focus: "tcs" });
        await a.wait(300);
        await a.set({ why: true });
        await a.wait(3200);
        await a.click({ at: "done" }, { why: false, focus: null });
        await a.wait(500);
        await a.set({ brief: false });
        await a.wait(600);
      }}
    >
      {(v) => {
        let left = v.typed;
        return (
          <>
            {/* app window */}
            <div
              style={{ position: "absolute", left: 40, top: 36, width: 880, height: 528, borderRadius: 16, overflow: "hidden", display: "flex", background: "#f7f7f4", color: "#1d1f1c", boxShadow: "0 30px 80px -24px #000c, 0 0 0 .5px #0004" }}
            >
              {/* sidebar */}
              <div style={{ width: 170, background: "#efeee9", borderRight: "1px solid #0000000d", padding: "18px 14px", fontSize: 13 }}>
                <div style={{ display: "flex", gap: 6, marginBottom: 22 }}>
                  <i style={{ width: 11, height: 11, borderRadius: 9, background: "#ff5f57" }} />
                  <i style={{ width: 11, height: 11, borderRadius: 9, background: "#febc2e" }} />
                  <i style={{ width: 11, height: 11, borderRadius: 9, background: "#28c840" }} />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700, fontSize: 15, marginBottom: 20 }}>
                  <span style={{ width: 22, height: 22, borderRadius: 6, background: "#111", color: "#fff", display: "grid", placeItems: "center", fontSize: 12 }}>➤</span>
                  Finlio
                </div>
                {["Today", "Holdings", "Accounts", "Goals"].map((n, i) => (
                  <div key={n} style={{ padding: "7px 10px", borderRadius: 8, marginBottom: 2, background: i === 0 ? "#fff" : "transparent", fontWeight: i === 0 ? 600 : 400, color: i === 0 ? "#111" : "#6b6d66", boxShadow: i === 0 ? "0 1px 2px #0000000f" : undefined }}>
                    {n}
                  </div>
                ))}
              </div>

              {/* main */}
              <div style={{ flex: 1, padding: "22px 26px", position: "relative" }}>
                <div style={{ fontSize: 13, color: "#6b6d66" }}>Good morning · Tue, 8:45</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginTop: 6 }}>
                  <span style={{ fontSize: 34, fontWeight: 700, letterSpacing: "-0.03em" }}>₹18,42,300</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: "#15803d" }}>▲ ₹4,120 this week</span>
                </div>
                <div style={{ fontSize: 12, color: "#8a8c85", marginTop: 2 }}>Everything you own, in one place · 4 accounts</div>

                <div style={{ marginTop: 18, borderTop: "1px solid #0000000d" }}>
                  {HOLDINGS.map((h) => {
                    const on = v.focus === h.id;
                    return (
                      <div
                        key={h.id}
                        data-at={`row-${h.id}`}
                        style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 10px", margin: "2px -10px 0", borderRadius: 10, fontSize: 13.5, background: on ? "#e8f7ee" : "transparent", boxShadow: on ? `inset 0 0 0 1.5px ${ACCENT}` : undefined, transition: "background .25s, box-shadow .25s" }}
                      >
                        <span style={{ width: 8, height: 8, borderRadius: 9, background: h.id === "tcs" ? "#f59e0b" : "#c7c8c1" }} />
                        <span style={{ flex: 1, fontWeight: 550 }}>{h.name}</span>
                        <span style={{ width: 90, color: "#8a8c85", fontSize: 12 }}>{h.kind}</span>
                        <span style={{ width: 90, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{h.value}</span>
                        <span style={{ width: 44, textAlign: "right", color: "#8a8c85", fontSize: 12 }}>{h.share}</span>
                      </div>
                    );
                  })}
                </div>

                {/* the brief */}
                <AnimatePresence>
                  {v.brief && (
                    <motion.div
                      initial={{ opacity: 0, x: 24, filter: "blur(6px)" }}
                      animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                      exit={{ opacity: 0, x: 16, filter: "blur(6px)" }}
                      transition={{ type: "spring", stiffness: 320, damping: 32 }}
                      style={{ position: "absolute", right: 18, top: 18, width: 300, borderRadius: 14, background: "#111312", color: "#f2f3ef", padding: "16px 16px 14px", boxShadow: "0 24px 50px -18px #000a" }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "#9ca39b" }}>
                        <span style={{ width: 7, height: 7, borderRadius: 9, background: ACCENT, boxShadow: `0 0 10px ${ACCENT}` }} />
                        Morning brief · before the open
                      </div>
                      <div style={{ marginTop: 10, fontSize: 13.5, lineHeight: 1.5, minHeight: 150 }}>
                        {BRIEF.map((line, i) => {
                          const shown = line.slice(0, Math.max(0, left));
                          left -= line.length;
                          return shown ? (
                            <p key={i} style={{ margin: "0 0 8px", color: i === 1 ? "#fff" : "#d6d9d2" }}>
                              {shown}
                              {shown.length < line.length && <span style={{ opacity: 0.6 }}>▍</span>}
                            </p>
                          ) : null;
                        })}
                      </div>

                      <AnimatePresence>
                        {v.why && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            style={{ overflow: "hidden" }}
                          >
                            <div style={{ marginTop: 4, padding: "10px 12px", borderRadius: 10, background: "#1c201d", border: "1px solid #ffffff14", fontSize: 12.5, lineHeight: 1.5 }}>
                              <div style={{ fontWeight: 650, color: ACCENT, marginBottom: 4 }}>Why TCS might move</div>
                              Indian IT exporters often follow US tech at the open. Nothing to do. It&apos;s 6% of your money, and your plan hasn&apos;t changed.
                            </div>
                            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 10 }}>
                              <span data-at="done" style={{ fontSize: 12, fontWeight: 600, padding: "5px 12px", borderRadius: 20, background: "#f2f3ef", color: "#111" }}>Got it</span>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* notification */}
            <AnimatePresence>
              {v.toast && (
                <motion.div
                  data-at="toast"
                  initial={{ opacity: 0, y: -16, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  style={{ position: "absolute", right: 60, top: 54, width: 290, display: "flex", gap: 10, alignItems: "center", padding: "11px 13px", borderRadius: 14, background: "#262a28e8", backdropFilter: "blur(20px)", color: "#fff", boxShadow: "0 20px 40px -16px #000c, 0 0 0 .5px #ffffff26", fontSize: 13 }}
                >
                  <span style={{ width: 30, height: 30, borderRadius: 8, background: "#111", display: "grid", placeItems: "center", fontSize: 14 }}>➤</span>
                  <span style={{ lineHeight: 1.3 }}>
                    <b style={{ fontWeight: 650 }}>Finlio</b>
                    <br />
                    <span style={{ color: "#c9ccc7" }}>Your brief is ready. 3 things today.</span>
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        );
      }}
    </Stageshow>
  );
}
