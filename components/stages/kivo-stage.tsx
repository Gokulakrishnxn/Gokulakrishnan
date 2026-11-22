"use client";

import { AnimatePresence, motion } from "motion/react";
import { Stageshow } from "@/components/stageshow/stageshow";

// Kivo demo: hold fn, speak, and clean punctuated text lands at the cursor, in any app,
// without the voice leaving the Mac.

type Target = "mail" | "chat";
type S = {
  target: Target;
  listening: boolean;
  done: boolean;
  mail: number; // characters of MAIL_TEXT shown
  chat: number; // characters of CHAT_TEXT shown
  sent: boolean;
};

const MAIL_TEXT =
  "Hi Priya, quick update on the launch. The beta goes out on Thursday, and I'll share the release notes tonight. Could you check the onboarding copy before then?";
const CHAT_TEXT = "Beta ships Thursday. Release notes tonight, onboarding copy with Priya.";

const INITIAL: S = { target: "mail", listening: false, done: false, mail: 0, chat: 0, sent: false };
const STILL: S = { target: "mail", listening: false, done: true, mail: MAIL_TEXT.length, chat: 0, sent: false };

const caret = <span style={{ display: "inline-block", width: 1.5, height: 15, marginLeft: 1, background: "#3478f6", verticalAlign: "-2px" }} />;

function Waveform({ active }: { active: boolean }) {
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 2.5, height: 18 }}>
      {Array.from({ length: 14 }, (_, i) => (
        <motion.span
          key={i}
          style={{ width: 2.5, borderRadius: 2, background: "#fff", display: "block" }}
          animate={active ? { height: [4, 6 + ((i * 7) % 12), 4 + ((i * 5) % 9), 4] } : { height: 3 }}
          transition={active ? { duration: 0.7 + (i % 4) * 0.12, repeat: Infinity, ease: "easeInOut" } : { duration: 0.2 }}
        />
      ))}
    </span>
  );
}

export function KivoStage() {
  return (
    <Stageshow<S>
      initial={INITIAL}
      still={STILL}
      caption="Hold fn and speak. Clean, punctuated text appears at your cursor in Mail, then in a chat, all on your Mac."
      background="radial-gradient(ellipse 70% 60% at 20% 25%,#4b3b8f 0,transparent 70%),radial-gradient(ellipse 60% 60% at 85% 80%,#1f5f73 0,transparent 70%),linear-gradient(160deg,#17162a,#11131b)"
      pan={(v) => (v.target === "chat" ? 470 : 20)}
      script={async (a) => {
        await a.wait(700);
        // dictate into Mail
        await a.click({ at: "mail-body" });
        await a.wait(400);
        await a.keys("hold fn");
        await a.set({ listening: true });
        await a.wait(500);
        for (let n = 0; n <= MAIL_TEXT.length; n += 4) {
          await a.set({ mail: n });
          await a.wait(28);
        }
        await a.set({ mail: MAIL_TEXT.length });
        await a.keys(null);
        await a.set({ listening: false, done: true });
        await a.wait(1600);
        await a.set({ done: false });

        // then into a chat, same key, same result
        await a.click({ at: "chat-input" }, { target: "chat" });
        await a.wait(400);
        await a.keys("hold fn");
        await a.set({ listening: true });
        await a.wait(400);
        for (let n = 0; n <= CHAT_TEXT.length; n += 4) {
          await a.set({ chat: n });
          await a.wait(28);
        }
        await a.set({ chat: CHAT_TEXT.length });
        await a.keys(null);
        await a.set({ listening: false, done: true });
        await a.wait(900);
        await a.keys("⏎");
        await a.set({ sent: true, chat: 0 });
        await a.wait(1500);
        await a.keys(null);
        await a.set({ done: false });
        await a.wait(500);
      }}
    >
      {(v) => (
        <>
          {/* menu bar */}
          <div style={{ position: "absolute", inset: "0 0 auto", height: 30, display: "flex", alignItems: "center", gap: 18, padding: "0 28px", fontSize: 13, color: "#ffffffde", background: "#0d0f1680", backdropFilter: "blur(20px)" }}>
            <span style={{ fontWeight: 650 }}>{v.target === "mail" ? "Mail" : "Chat"}</span>
            <span>File</span>
            <span>Edit</span>
            <span>View</span>
            <span style={{ flex: 1 }} />
            <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, opacity: 0.85 }}>
              <span style={{ width: 6, height: 6, borderRadius: 9, background: v.listening ? "#ff5f57" : "#ffffff80" }} />
              Kivo
            </span>
            <span>Tue 9:41</span>
          </div>

          {/* Mail compose */}
          <div style={{ position: "absolute", left: 40, top: 62, width: 450, height: 400, borderRadius: 14, background: "#fbfbfa", color: "#1f2024", boxShadow: "0 24px 60px -20px #000a, 0 0 0 .5px #0003", overflow: "hidden", opacity: v.target === "mail" ? 1 : 0.92 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7, height: 38, padding: "0 14px", borderBottom: "1px solid #00000010", fontSize: 12.5, fontWeight: 600, color: "#555" }}>
              <i style={{ width: 11, height: 11, borderRadius: 9, background: "#ff5f57" }} />
              <i style={{ width: 11, height: 11, borderRadius: 9, background: "#febc2e" }} />
              <i style={{ width: 11, height: 11, borderRadius: 9, background: "#28c840" }} />
              <span style={{ margin: "0 auto", transform: "translateX(-24px)" }}>New Message</span>
            </div>
            {[
              ["To:", "Priya"],
              ["Subject:", "Launch plan"],
            ].map(([k, val]) => (
              <div key={k} style={{ display: "flex", gap: 8, padding: "9px 18px", borderBottom: "1px solid #0000000c", fontSize: 13.5 }}>
                <span style={{ color: "#8b8c92" }}>{k}</span>
                <span>{val}</span>
              </div>
            ))}
            <div data-at="mail-body" style={{ padding: "16px 18px", fontSize: 14.5, lineHeight: 1.6, minHeight: 200 }}>
              {MAIL_TEXT.slice(0, v.mail)}
              {v.target === "mail" && caret}
            </div>
          </div>

          {/* Chat */}
          <div style={{ position: "absolute", right: 40, top: 92, width: 390, height: 370, borderRadius: 14, background: "#1f2128", color: "#eceef3", boxShadow: "0 24px 60px -20px #000c, 0 0 0 .5px #ffffff1f", overflow: "hidden", display: "flex", flexDirection: "column" }}>
            <div style={{ padding: "12px 16px", borderBottom: "1px solid #ffffff12", fontSize: 13.5, fontWeight: 650 }}># launch</div>
            <div style={{ flex: 1, padding: "14px 16px", display: "flex", flexDirection: "column", gap: 12, fontSize: 13.5, lineHeight: 1.45 }}>
              <div>
                <b style={{ fontWeight: 650 }}>Arjun</b> <span style={{ color: "#8e93a0", fontSize: 11.5 }}>9:32</span>
                <div style={{ color: "#c9ccd6" }}>When does the beta go out?</div>
              </div>
              <AnimatePresence>
                {v.sent && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                    <b style={{ fontWeight: 650 }}>You</b> <span style={{ color: "#8e93a0", fontSize: 11.5 }}>9:41</span>
                    <div style={{ color: "#c9ccd6" }}>{CHAT_TEXT}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div data-at="chat-input" style={{ margin: 12, padding: "10px 12px", borderRadius: 10, background: "#2a2d35", fontSize: 13.5, minHeight: 40, color: v.chat ? "#eceef3" : "#8e93a0", boxShadow: v.target === "chat" ? "0 0 0 1.5px #3478f6" : undefined }}>
              {v.chat ? CHAT_TEXT.slice(0, v.chat) : "Message #launch"}
              {v.target === "chat" && !v.sent && caret}
            </div>
          </div>

          {/* Kivo pill */}
          <AnimatePresence>
            {(v.listening || v.done) && (
              <motion.div
                initial={{ opacity: 0, y: 14, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 420, damping: 30 }}
                style={{ position: "absolute", left: "50%", bottom: 80, x: "-50%", display: "flex", alignItems: "center", gap: 12, padding: "9px 16px 9px 10px", borderRadius: 999, background: "#111216ee", backdropFilter: "blur(16px)", color: "#fff", fontSize: 13, boxShadow: "0 16px 40px -12px #000c, 0 0 0 .5px #ffffff26" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- a 26px icon inside the scaled stage */}
                <img src="/logos/apps/kivo.svg" alt="" width={26} height={26} style={{ borderRadius: 8, boxShadow: "0 0 0 .5px #ffffff30" }} />
                {v.listening ? (
                  <>
                    <Waveform active />
                    <span style={{ color: "#c9ccd6" }}>Listening…</span>
                  </>
                ) : (
                  <span style={{ color: "#c9ccd6" }}>
                    <span style={{ color: "#5fe08a", fontWeight: 650 }}>✓ Inserted</span> · on-device
                  </span>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </Stageshow>
  );
}
