"use client";

import { Bento, Cursor, Roll, Stage, useBeats } from "../stage";
import "./base.css";
import "./finlio.css";

const HOLD = [["Nifty 50 index fund", "₹6,20,400", 34], ["HDFC Bank", "₹2,85,100", 15], ["EPF", "₹4,02,200", 22], ["Gold ETF", "₹1,48,000", 8]] as const;

function Hero() {
  const b = useBeats([900, 1700, 850, 260, 4400, 700], 4);
  const open = b === 3 || b === 4;
  return (
    <>
      <div className="fl-sheet win" data-open={open || undefined}>
        <div className="fl-top"><span>Everything you own</span><span>Tue, 8:45</span></div>
        <div className="fl-total"><Roll value={b >= 1 && b < 5 ? "₹18,42,300" : "₹18,38,180"} /><em data-on={(b >= 1 && b < 5) || undefined}>▲ ₹4,120 this week</em></div>
        <ul>{HOLD.map(([n, v, p]) => <li key={n} data-hit={(open && n === "HDFC Bank") || undefined}><span>{n}</span><i style={{ width: p * 2.1 }} /><b>{v}</b></li>)}</ul>
      </div>
      <div className="fl-brief" data-on={open || undefined}>
        <span>The brief</span>
        <p>HDFC Bank reports its results today. It is 15% of what you own, so expect your total to move with it.</p>
      </div>
      <Cursor x={b < 2 ? 420 : 178} y={b < 2 ? 262 : 186} down={b === 3} hidden={b === 4 || b === 5 || b === 0} />
    </>
  );
}

const LINE = "M0 96C22 92 34 98 58 86S96 90 118 74 158 80 180 60 214 70 236 50 276 54 298 32 336 34 370 18";
function Year() {
  return (
    <>
      <svg className="fl-line" width="370" height="130" viewBox="0 0 370 130"><path className="area" d={`${LINE}V130H0Z`} /><path className="stroke" pathLength="1" d={LINE} /></svg>
      <div className="fl-axis"><span>Apr</span><span>Jul</span><span>Oct</span><span>Jan</span><span>Mar</span></div>
      <div className="fl-year">April to March</div>
    </>
  );
}

const HELLO = [["Good morning", "English"], ["காலை வணக்கம்", "Tamil"], ["सुप्रभात", "Hindi"], ["శుభోదయం", "Telugu"], ["ಶುಭೋದಯ", "Kannada"], ["शुभ प्रभात", "Marathi"]];
function Languages() {
  const b = useBeats(HELLO.map(() => 1900), 1);
  return <div className="fl-hello">{HELLO.map(([t, l], i) => <div key={l} data-s={i === b ? "on" : i === (b + 5) % 6 ? "off" : undefined}><strong>{t}</strong><span>{l}</span></div>)}</div>;
}

function Converge() {
  const b = useBeats([1300, 2400], 1);
  return <div className="fl-apps" data-one={b === 1 || undefined}>{["#e9553f", "#3f7be9", "#e8a72c", "#7a56d8"].map((c, i) => <i key={c} style={{ background: c }} data-n={i} />)}<img src="/logos/finlio.png" alt="" width="52" height="52" /></div>;
}

function Ask() {
  const b = useBeats([700, 1300, 3800, 500], 2);
  return (
    <div className="fl-chat">
      <p className="me" data-on={(b >= 1 && b < 3) || undefined}>Should I sell TCS?</p>
      <p data-on={b === 2 || undefined}>I can&apos;t tell you that. TCS is 6% of what you own, ₹1,10,600.</p>
    </div>
  );
}

export function FinlioDemo() {
  return (
    <Bento layout="a" caption="A sample portfolio. None of this is anybody's real money.">
      <Stage w={550} h={309} className="fl hero" label="Finlio adds up a sample portfolio, then explains why HDFC Bank might move today."><Hero /></Stage>
      <div className="col">
        <Stage w={370} h={176} className="fl year" label="A line chart of a sample financial year, April to March."><Year /></Stage>
        <Stage w={370} h={176} className="fl hello" label="Good morning in English, Tamil, Hindi, Telugu, Kannada and Marathi."><Languages /></Stage>
      </div>
      <div className="col">
        <Stage w={172} h={126} className="fl apps" label="Four finance apps fold into one."><Converge /></Stage>
        <Stage w={172} h={226} className="fl ask" label="Asked whether to sell TCS, Finlio declines and shows what you hold."><Ask /></Stage>
      </div>
    </Bento>
  );
}
