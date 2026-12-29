"use client";

import { Bento, Cursor, Roll, Stage, useBeats } from "../stage";
import "./base.css";
import "./visor.css";

const STEPS = [["Thinking", "3.1s"], ["Read package.json", "0.2s"], ["Edit build.ts", "0.4s"], ["Bash", ""], ["Read dist/", ""]];

function Hero() {
  const b = useBeats([1100, 1700, 800, 220, 1100, 800, 220, 2300, 600], 4);
  const paused = b >= 1 && b <= 6;
  const edited = b >= 4;
  const ran = b === 7;
  return (
    <>
      <div className="vs-steps">
        {STEPS.map(([s, t], i) => <div key={s} data-s={i < 3 || (i === 3 && ran) ? "done" : i === 3 ? (paused ? "hold" : "run") : ran ? "run" : "wait"}><i /><span>{s}</span><b>{i === 3 ? (ran ? "1.8s" : paused ? "paused" : "") : t}</b></div>)}
      </div>
      <div className="vs-card" data-on={paused || undefined}>
        <div className="vs-h">Bash wants to run</div>
        <code>rm -rf <mark key={String(edited)} data-new={edited || undefined}>{edited ? "dist/cache" : "~/"}</mark></code>
        <div className="vs-btns"><span>Deny</span><span data-down={b === 3 || undefined}>Edit</span><span className="go" data-down={b === 6 || undefined}>Approve</span></div>
      </div>
      <Cursor x={b < 2 || b > 6 ? 470 : b < 5 ? 362 : 462} y={b < 2 || b > 6 ? 268 : 214} down={b === 3 || b === 6} hidden={b === 0 || b > 6} />
    </>
  );
}

const COST = ["0.004,182", "0.011,940", "0.019,305", "0.026,711"];
function Cost() {
  const b = useBeats([1100, 1100, 1100, 2400], 3);
  return (
    <div className="vs-cost">
      <strong>$<Roll value={COST[b].replace(",", "")} /></strong>
      <div>{[["Input", 0.34], ["Cached", 0.78], ["Output", 0.52]].map(([l, n]) => <span key={l as string}>{l}<i style={{ transform: `scaleX(${(n as number) * (b + 1) / 4})` }} /></span>)}</div>
    </div>
  );
}

const SPANS = [[0, 100, 0], [3, 22, 1], [27, 10, 1], [39, 46, 1], [43, 17, 2], [62, 20, 2], [88, 10, 1]];
const Spans = () => <div className="vs-spans">{SPANS.map(([x, w, d], i) => <i key={i} data-d={d} style={{ left: `${x}%`, width: `${w}%`, top: i * 19 }} />)}<u /></div>;

export function VisorDemo() {
  return (
    <Bento layout="d" caption="A mock run, the same kind the app starts with. No key, no spend.">
      <Stage w={550} h={309} className="vs hero" label="A risky shell command is paused, edited to something safer, and approved."><Hero /></Stage>
      <Stage w={271} h={176} className="vs cost" label="The cost of a run, counted to a millionth of a dollar."><Cost /></Stage>
      <Stage w={271} h={176} className="vs spans" label="Nested spans of a run, with a playhead moving across them."><Spans /></Stage>
    </Bento>
  );
}
