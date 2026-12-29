import type { ReactNode } from "react";
import { Copy } from "./copy";

export const slug = (s: string) => s.toLowerCase().replace(/<[^>]+>|&[^;]+;|[^a-z0-9 -]/g, "").trim().replace(/\s+/g, "-");

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (<><h2 id={slug(title)} data-section>{title}</h2>{children}</>);
}

/** A paragraph with a handwritten note in the margin. */
export function Noted({ note, children }: { note: string; children: ReactNode }) {
  return (
    <div className="noted">
      <p>{children}</p>
      <div className="note" data-reveal>
        <svg className="tall" viewBox="0 0 9 40" preserveAspectRatio="none" aria-hidden><path pathLength="1" d="M.6 1.4 7.6.6 8.3 20 7.8 39.2.4 38.6" /></svg>
        <svg className="wide" viewBox="0 0 100 7" preserveAspectRatio="none" aria-hidden><path pathLength="1" d="M.4.6.7 5.8 50 6.4 99.4 5.7 99.6.4" /></svg>
        <span>{note}</span>
      </div>
    </div>
  );
}

export const Mark = ({ children }: { children: ReactNode }) => <mark className="hl" data-reveal>{children}</mark>;

export function Code({ children }: { children: string }) {
  return (
    <div className="code">
      <span className="prompt" aria-hidden>›_</span>
      <pre tabIndex={0} aria-label="Command">{children.split("\n").map((line, i) => {
        const [first, ...rest] = line.split(" ");
        return (
          <span key={i}>{i > 0 && "\n"}<b>{first}</b>{rest.map((w, j) => w.startsWith("-") ? <i key={j}> {w}</i> : ` ${w}`)}</span>
        );
      })}</pre>
      <Copy text={children} />
    </div>
  );
}

export function Parts({ items }: { items: [string, ReactNode][] }) {
  return <dl className="parts">{items.map(([term, body]) => <div key={term}><dt>{term}</dt><dd>{body}</dd></div>)}</dl>;
}
