"use client";

import { Bento, Key, Stage, Typed, useBeats } from "../stage";
import "./base.css";
import "./clipy.css";

const TABS = [["All", 24], ["Text", 11], ["Images", 6], ["Links", 7]] as const;

function Hero() {
  const b = useBeats([900, 1600, 1100, 900, 2700, 600], 4);
  const has = b >= 1 && b < 5;
  const clean = b >= 3 && b < 5;
  return (
    <>
      <div className="cp-panel win">
        <div className="cp-tabs">{TABS.map(([t, n], i) => <span key={t} data-on={i === 0 || undefined}>{t}<i>{i === 0 || i === 3 ? n + (has ? 1 : 0) : n}</i></span>)}</div>
        <div className="cp-list" data-has={has || undefined}>
          <div className="cp-row fresh" data-hot={b >= 2 && b < 5 ? true : undefined}>
            <em data-k={clean ? "ok" : "warn"}>{clean ? "Clean" : "Tracked"}</em>
            <span>shop.example.com/lamp<s data-gone={clean || undefined}>?utm_source=share&amp;utm_medium=chat</s></span>
            <Key down={b === 3} className="tiny">⌃1</Key>
          </div>
          <div className="cp-row"><em>Text</em><span>Budget: ₹ 4,800 + 2 × 650</span></div>
          <div className="cp-row"><em>Image</em><i className="cp-img" /><span>Promenade, 6 am</span></div>
          <div className="cp-row"><em>JSON</em><span className="mono">{`{ "status": "ok" }`}</span></div>
          <div className="cp-row"><em>Repo</em><span>github.com/Gokulakrishnxn/Clipy</span></div>
        </div>
      </div>
    </>
  );
}

function Sum() {
  const b = useBeats([700, 1000, 3000, 500], 2);
  return <div className="cp-sum"><p><Typed on={b === 1 || b === 2} speed={45}>12*7 + (3-1)^2</Typed></p><p data-on={b === 2 || undefined}>= 88</p></div>;
}
function Danger() {
  const b = useBeats([800, 3600, 500], 1);
  return <div className="cp-danger" data-on={b === 1 || undefined}><code>rm -rf ~/.cache</code><span>This deletes files. Paste anyway?</span></div>;
}
function Clip() {
  const b = useBeats([1500, 900], 0);
  return <svg className="cp-clip" data-hop={b === 1 || undefined} width="62" height="76" viewBox="3 1 12 17" fill="none" stroke="currentColor" strokeWidth="1.600" strokeLinecap="round" strokeLinejoin="round"><path d="M5 16.200V6.600A4 4 0 0 1 13 6.600V10.400A2 2 0 0 1 9 10.400V6.800" /></svg>;
}
function Keys() {
  const b = useBeats([1100, 180, 180, 900], 0);
  return <div className="cp-keys"><Key down={b >= 1}>⇧</Key><Key down={b >= 2}>⌘</Key><Key down={b === 3}>V</Key></div>;
}

export function ClipyDemo() {
  return (
    <Bento layout="a" caption="Sorted by kind, with one key to fix the small things.">
      <Stage w={550} h={309} className="cp hero" label="A copied link arrives in Clipy marked as tracked, and one key strips the tracking."><Hero /></Stage>
      <div className="col">
        <Stage w={370} h={176} className="cp sum" label="A copied sum shows its answer, 88."><Sum /></Stage>
        <Stage w={370} h={176} className="cp danger" label="A command that deletes files gets a warning before you paste it."><Danger /></Stage>
      </div>
      <div className="col">
        <Stage w={172} h={126} className="cp clip" label="The paperclip icon bounces when you copy."><Clip /></Stage>
        <Stage w={172} h={226} className="cp keys" label="Shift, Command, V."><Keys /></Stage>
      </div>
    </Bento>
  );
}
