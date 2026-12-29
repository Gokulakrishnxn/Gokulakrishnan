"use client";

import { useEffect, useState } from "react";
import { Bento, Stage, Wave, useBeats } from "../stage";
import "./base.css";
import "./walkie.css";

function Phone({ name, talk, hear, onHold }: { name: string; talk: boolean; hear: boolean; onHold?: (down: boolean) => void }) {
  const state = talk ? "On air" : hear ? "Listening" : "Hold to talk";
  return (
    <div className="wk-phone" data-talk={talk || undefined} data-hear={hear || undefined}>
      <div className="wk-name">{name}</div>
      <div className="wk-wave"><Wave n={13} on={hear} /></div>
      <button type="button" disabled={!onHold} aria-label="Hold to talk to Priya" tabIndex={onHold ? 0 : -1}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); onHold?.(true); }}
        onPointerUp={() => onHold?.(false)} onPointerCancel={() => onHold?.(false)}
        onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); onHold?.(true); } }}
        onKeyUp={(e) => { if (e.key === " " || e.key === "Enter") onHold?.(false); }} onBlur={() => onHold?.(false)}
        onContextMenu={(e) => e.preventDefault()}><i /><i /><i /><u /></button>
      <span>{state}</span>
    </div>
  );
}

function Hero() {
  const [held, setHeld] = useState<boolean | null>(null);
  const b = useBeats([1400, 2300, 700, 2300], 1, held !== null);
  useEffect(() => {
    if (held !== false) return;
    const t = setTimeout(() => setHeld(null), 2600);
    return () => clearTimeout(t);
  }, [held]);
  const me = held ?? b === 1;
  const them = held === null && b === 3;
  return (
    <div className="wk-pair">
      <Phone name="You" talk={me} hear={them} onHold={setHeld} />
      <Phone name="Priya" talk={them} hear={me} />
    </div>
  );
}

function Turns() {
  const b = useBeats([1700, 1700], 0);
  return <div className="wk-turns"><span data-on={b === 0 || undefined}>You</span><span data-on={b === 1 || undefined}>Priya</span></div>;
}

export function WalkieDemo() {
  return (
    <Bento layout="d" caption="Hold the button on your phone. It works here too.">
      <Stage w={550} h={309} interactive className="wk hero" label="Two phones on one channel. Hold the button to talk."><Hero /></Stage>
      <Stage w={271} h={176} className="wk turns" label="One person talks at a time."><Turns /></Stage>
      <Stage w={271} h={176} className="wk voice" label="A voice waveform."><div className="wk-voice"><Wave n={34} on /></div></Stage>
    </Bento>
  );
}
