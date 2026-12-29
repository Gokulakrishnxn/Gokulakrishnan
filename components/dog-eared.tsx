"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import type { Kind, Leaf } from "@/lib/content";

const KEY = "dog-eared";
const TITLES: Record<Kind, string> = { thought: "Thoughts", essay: "Essays", passage: "Passages", book: "Books", trail: "The trail" };
const ORDER: Kind[] = ["thought", "essay", "book", "passage", "trail"];

const short = (iso: string) => `${Number(iso.slice(8, 10))} ${new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" }).format(new Date(iso))}`;
const Out = ({ href, children }: { href?: string; children: ReactNode }) => href ? <Link className="link" href={href}>{children}</Link> : <>{children}</>;

export function Pages({ leaves }: { leaves: Leaf[] }) {
  const [folded, setFolded] = useState<string[]>([]);
  const [only, setOnly] = useState(false);
  const [lifted, setLifted] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      if (Array.isArray(saved)) setFolded(saved.filter((id) => leaves.some((l) => l.id === id)));
    } catch {}
  }, [leaves]);

  const fold = (id: string) => {
    const next = folded.includes(id) ? folded.filter((f) => f !== id) : [...folded, id];
    setFolded(next);
    if (!next.length) setOnly(false);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  };

  const corner = (l: Leaf) => (
    <button type="button" className="corner" aria-pressed={folded.includes(l.id)} aria-label={`Fold the corner of ${l.title ?? l.from ?? "this page"}`} onClick={() => fold(l.id)} />
  );
  const leaf = (l: Leaf, className: string) => ({ id: l.id, className: `leaf ${className}`, "data-folded": folded.includes(l.id) || undefined });
  const body = (l: Leaf) => <div className="leaf-body" dangerouslySetInnerHTML={{ __html: l.html }} />;
  const tag = (l: Leaf) => l.sample && <span className="sample">sample</span>;

  const draw: Record<Kind, (list: Leaf[]) => ReactNode> = {
    thought: (list) => list.map((l) => (
      <article key={l.id} {...leaf(l, "thought")}>
        <time dateTime={l.date}>{short(l.date)}</time>
        <div>{body(l)}{l.from && <p className="src">from <Out href={l.link}>{l.from}</Out></p>}</div>
        {corner(l)}
      </article>
    )),
    essay: (list) => list.map((l) => (
      <article key={l.id} {...leaf(l, "essay")}>
        <h3><Out href={l.link}>{l.title}</Out><span className="by">, {l.by}</span>{tag(l)}</h3>
        {body(l)}
        {corner(l)}
      </article>
    )),
    book: (list) => (
      <>
        <div className="shelf" aria-hidden>
          {list.map((b, i) => (
            <span key={b.id} className="spine" data-cloth={i % 4} data-up={lifted === b.id || folded.includes(b.id) || undefined} onPointerEnter={() => setLifted(b.id)} onPointerLeave={() => setLifted(null)} style={{ "--w": `${Math.round(Math.min(46, Math.max(b.title!.length > 24 ? 36 : 24, (b.pages ?? 300) / 22)))}px`, "--h": `${132 + ((b.title!.length * 13) % 34)}px` } as CSSProperties}><i>{b.title}</i></span>
          ))}
          <span className="room">room for more</span>
        </div>
        {list.map((l) => (
          <article key={l.id} {...leaf(l, "essay")} onPointerEnter={() => setLifted(l.id)} onPointerLeave={() => setLifted(null)}>
            <h3><Out href={l.link}>{l.title}</Out><span className="by">, {l.by}</span>{tag(l)}</h3>
            {body(l)}
            {corner(l)}
          </article>
        ))}
      </>
    ),
    passage: (list) => list.map((l) => (
      <article key={l.id} {...leaf(l, "passage")}>
        <div className="paper">
          <blockquote>{body(l)}</blockquote>
          <p className="src">{l.by}, <Out href={l.link}>{l.title}</Out>{tag(l)}</p>
        </div>
        {corner(l)}
      </article>
    )),
    trail: (list) => (
      <div className="trail">
        <svg viewBox="0 0 10 1000" preserveAspectRatio="none" aria-hidden><path pathLength="1" d="M5 0C6.500 60 3.400 120 5.200 190S3.600 330 5 400 6.700 520 4.600 600 6.200 730 4.900 800 5.600 940 5 1000" /></svg>
        <ol className="thread">
          {list.map((l) => (
            <li key={l.id}>
              <article {...leaf(l, "question")}>
                <time dateTime={l.date}>{l.date.slice(0, 4)}</time>
                <div><h3>{l.title}{tag(l)}</h3>{body(l)}{l.from && <p className="src">led to <Out href={l.link}>{l.from}</Out></p>}</div>
                {corner(l)}
              </article>
            </li>
          ))}
        </ol>
      </div>
    ),
  };

  return (
    <>
      <header className="head">
        <h1>Dog-eared</h1>
        {folded.length ? <button type="button" className="meta mine" aria-pressed={only} onClick={() => setOnly(!only)}>{only ? "Show every page" : `${folded.length} folded by you`}</button> : <span className="meta">{leaves.length} pages</span>}
      </header>
      <div className="prose">
        <p>I fold the corner of a page when I want to find it again. These are the pages: things I thought, essays other people wrote, books, lines I copied out, and the questions that keep coming back.</p>
        <p>If one of them is useful to you, fold it too. The corner stays folded on your device.</p>
        {ORDER.map((kind) => {
          const list = leaves.filter((l) => l.kind === kind && (!only || folded.includes(l.id)));
          return list.length ? <section key={kind}><h2 id={kind} data-section>{TITLES[kind]}</h2>{draw[kind](list)}</section> : null;
        })}
      </div>
    </>
  );
}
