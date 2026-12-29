import type { Metadata } from "next";
import { FoldName } from "@/components/fold-name";
import { Footer } from "@/components/footer";
import { slug } from "@/components/prose";
import { SectionPill } from "@/components/section-pill";
import { knowledge, type Source } from "@/content/knowledge";
import "./knowledge.css";

const description = "The links I learn from: courses, YouTube channels, papers, design and UI components.";
export const metadata: Metadata = { title: "Knowledge base", description, openGraph: { title: "Knowledge base", description } };

const total = knowledge.reduce((n, { links }) => n + links.length, 0);

/** What to call the link on the right: a channel's @name, or the site's address. */
function place(href: string) {
  const { hostname, pathname } = new URL(href);
  const host = hostname.replace(/^www\./, "");
  if (!/^(youtube\.com|youtu\.be)$/.test(host)) return { host };
  return pathname.startsWith("/@") ? { host: pathname.slice(1), channel: true } : { host: "YouTube", video: true };
}

function Icon({ link, channel, video }: { link: Source; channel?: boolean; video?: boolean }) {
  const { icon, iconDark, black, title } = link;
  return (
    <span className="know-icon" data-round={channel || undefined} data-black={black || undefined} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {icon && <img className={iconDark && "by-day"} src={`/knowledge/${icon}`} alt="" width={18} height={18} loading="lazy" />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {iconDark && <img className="by-night" src={`/knowledge/${iconDark}`} alt="" width={18} height={18} loading="lazy" />}
      {!icon && (video ? <svg viewBox="0 0 18 18" fill="currentColor"><path d="M7 5.600v6.800L12.600 9Z" /></svg> : title[0])}
    </span>
  );
}

function Item({ link }: { link: Source }) {
  const { host, ...kind } = place(link.href);
  return (
    <li>
      <a href={link.href} target="_blank" rel="noreferrer">
        <Icon link={link} {...kind} />
        <span className="know-name">
          <b>{link.title}</b>
          {link.language && <span className="know-lang">{link.language}</span>}
          <svg width="9" height="9" viewBox="0 0 9 9" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M1.500 7.500 7.300 1.700M2.600 1.500h4.900v4.900" /></svg>
        </span>
        {host.toLowerCase() !== link.title.toLowerCase() && <span className="know-host">{host}</span>}
        <span className="know-about">{link.about}</span>
      </a>
    </li>
  );
}

export default function Knowledge() {
  return (
    <main className="page" id="top">
      <FoldName />
      <header className="head"><h1>Knowledge base</h1><span className="meta">{total} links</span></header>
      <div className="prose">
        <p>The links I learn from, and what each one is good for. Courses, YouTube channels, papers, design, and the UI components I go back to.</p>
        <nav className="know-topics" aria-label="Topics">
          {knowledge.map(({ topic, links }) => <a key={topic} href={`#${slug(topic)}`}>{topic} <span>{links.length}</span></a>)}
        </nav>
        {knowledge.map(({ topic, links }) => (
          <section key={topic}>
            <h2 id={slug(topic)} data-section>{topic}</h2>
            <ul className="know">{links.map((link) => <Item key={link.href} link={link} />)}</ul>
          </section>
        ))}
      </div>
      <Footer />
      <SectionPill title="Knowledge base" />
    </main>
  );
}
