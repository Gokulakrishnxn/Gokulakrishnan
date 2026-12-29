"use client";

import { Bento, Key, Stage, Typed, useBeats } from "../stage";
import "./base.css";
import "./haven.css";

function Hero() {
  const b = useBeats([1200, 420, 1700, 500, 2300, 1900, 600], 2);
  const open = b >= 1 && b <= 3;
  return (
    <>
      <div className="hv-notch" data-on={b === 4 || b === 5 || undefined}><i data-ok={b === 5 || undefined} /><span key={b === 5 ? "d" : "w"}>{b === 5 ? "Checklist is ready" : "Working…"}</span></div>
      <div className="hv-doc win">
        <div className="hv-bar"><span className="lights"><i /></span></div>
        <h4>Trip notes</h4>
        <p><mark data-on={b < 6 || undefined}>Book the bus by Tuesday, ask Arjun about the room, carry the film camera, and get cash before we leave.</mark></p>
        <p className="faint">Last time we forgot the charger.</p>
      </div>
      <div className="hv-comp" data-on={open || undefined} data-sent={b >= 4 || undefined}>
        <span className="hv-chip">Notes, 1 selection</span>
        <p><Typed on={b >= 2 && b <= 3} speed={38}>Turn this into a checklist</Typed></p>
        <div><span>Claude</span><b data-down={b === 3 || undefined}>↑</b></div>
      </div>
      <div className="hv-keys" data-on={b <= 1 || undefined}><Key down={b === 1}>⌥</Key><Key down={b === 1} className="wide">space</Key></div>
    </>
  );
}

const LOG = ["Opened Calculator", "Read the screen", "Clicked 7", "Clicked =", "Done in 14s"];
function Log() {
  const b = useBeats([800, 800, 800, 800, 2200], 4);
  return <div className="hv-log">{LOG.map((l, i) => <span key={l} data-on={i <= b || undefined}>{l}</span>)}</div>;
}

function Vault() {
  const b = useBeats([1500, 1300, 2700], 2);
  return (
    <div className="hv-vault" data-b={b}>
      <svg width="54" height="54" viewBox="0 0 54 54" fill="none" stroke="#e2553d" strokeWidth="2.400" strokeLinecap="round"><path pathLength="1" d="M13 20a16 16 0 0 1 28 0M11 31c0-9 6-16 16-16s16 7 16 16c0 4-.6 7-1.500 10M18 42c-1-3-1.500-7-1.500-11 0-6 4.500-10.500 10.500-10.500S37.500 25 37.500 31c0 6-1 11-3 15M24 47c-1.500-5-2-10-2-16 0-3 2-5.200 5-5.200s5 2.200 5 5.200c0 7-1 12-3 17M27 31c0 6 0 9-.5 12" /></svg>
      <p>{b === 2 ? <>Signed in.<br />The agent never saw the password.</> : <>An agent wants<br />to sign in to GitHub</>}</p>
    </div>
  );
}

export function HavenDemo() {
  return (
    <Bento layout="d" caption="Ask from where you are. The task finishes in the notch.">
      <Stage w={550} h={309} className="hv hero" label="Selected notes are sent to an agent with Option Space, and the task finishes in the notch."><Hero /></Stage>
      <Stage w={271} h={176} className="hv log" label="A task log: opened Calculator, read the screen, clicked a button."><Log /></Stage>
      <Stage w={271} h={176} className="hv vault" label="Touch ID approves a sign-in without showing the agent the password."><Vault /></Stage>
    </Bento>
  );
}
