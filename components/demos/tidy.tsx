"use client";

import { Bento, Cursor, Roll, Stage, useBeats } from "../stage";
import "./base.css";
import "./tidy.css";

const SIDE = ["Smart Scan", "System Junk", "Large & Old Files", "Duplicates", "Uninstaller", "Startup Items"];
const FOUND = [["Xcode DerivedData", "6.2 GB"], ["Homebrew cache", "1.4 GB"], ["App logs", "0.6 GB"]];

function Hero() {
  const b = useBeats([900, 220, 2000, 1500, 800, 240, 3000, 600], 3);
  const scanned = b >= 3 && b <= 5;
  const gone = b === 6;
  return (
    <>
      <div className="td-win win">
        <aside><span className="lights"><i /></span>{SIDE.map((s, i) => <span key={s} data-on={i === 0 || undefined}>{s}</span>)}</aside>
        <section>
          <div className="td-ring" data-b={b}>
            <svg width="128" height="128" viewBox="0 0 128 128"><circle cx="64" cy="64" r="57" /><circle className="go" pathLength="1" cx="64" cy="64" r="57" /></svg>
            <div><strong><Roll value={b >= 2 && b <= 5 ? "8.2" : "0.0"} /></strong><span>GB of junk</span></div>
          </div>
          <ul>{FOUND.map(([n, s], i) => <li key={n} data-on={scanned || undefined} data-gone={gone || undefined} style={{ transitionDelay: `${i * 80}ms` }}><i>✓</i><span>{n}</span><b>{s}</b></li>)}</ul>
          <p className="td-done" data-on={gone || undefined}>Moved to the Trash.<br />Put it back any time.</p>
          <span className="td-btn" data-down={b === 1 || b === 5 || undefined}>{b >= 3 ? "Clean" : b === 2 ? "Scanning" : "Scan"}</span>
        </section>
      </div>
      <Cursor x={b === 0 || b === 7 ? 452 : 358} y={b === 0 || b === 7 ? 190 : 276} down={b === 1 || b === 5} hidden={b === 2 || b === 6} />
    </>
  );
}

const Photo = () => <svg width="70" height="58" viewBox="0 0 70 58"><rect width="70" height="58" rx="7" fill="#ffd9a8" /><circle cx="50" cy="18" r="7" fill="#fff3d6" /><path d="M0 44 20 24l17 17 10-9 23 19v0a7 7 0 0 1-7 7H7a7 7 0 0 1-7-7Z" fill="#c0643f" /></svg>;
function Twins() {
  const b = useBeats([1500, 2600], 1);
  return <div className="td-twins" data-one={b === 1 || undefined}><div><Photo /></div><div><Photo /></div><span>{b ? "One copy kept" : "Same bytes"}</span></div>;
}

function Cpu() {
  return <div className="td-cpu"><span>CPU</span><div>{Array.from({ length: 26 }, (_, i) => <i key={i} style={{ height: `${Math.round(22 + 62 * Math.abs(Math.sin(i * 0.62) * Math.cos(i * 0.23)))}%`, animationDelay: `${-i * 170}ms` }} />)}</div></div>;
}

function Bin() {
  const b = useBeats([1100, 1500, 1900], 0);
  return (
    <div className="td-bin" data-b={b}>
      <i className="doc" />
      <svg width="62" height="68" viewBox="0 0 62 68" fill="none" stroke="#fff" strokeWidth="2.600" strokeLinejoin="round" strokeLinecap="round"><path d="M7 14h48l-5 46a5 5 0 0 1-5 4.500H17a5 5 0 0 1-5-4.500L7 14Z" fill="#8b5cf6" /><path d="M22 27l1.500 26M31 27v26M40 27l-1.500 26" opacity=".55" /></svg>
      <span>{b === 2 ? "Put back" : "Trash"}</span>
    </div>
  );
}

export function TidyDemo() {
  return (
    <Bento layout="c" caption="Results first. Cleaned files go to the Trash, and you can put them back.">
      <Stage w={550} h={309} className="td hero" label="Tidy scans a Mac, finds 8.2 GB of junk, and moves it to the Trash."><Hero /></Stage>
      <Stage w={178} h={178} className="td twins" label="Two identical photos become one."><Twins /></Stage>
      <Stage w={178} h={178} className="td cpu" label="A live CPU history chart."><Cpu /></Stage>
      <Stage w={178} h={178} className="td bin" label="A file goes in the Trash, then comes back out."><Bin /></Stage>
    </Bento>
  );
}
