import Link from "next/link";
import { builtAt, dayMonth, site } from "@/lib/site";
import { ThemeToggle } from "./theme";

/** Photo, name, tick, last update, résumé and theme buttons, the way the first site introduced him. */
export function Profile() {
  const [day, month] = dayMonth(builtAt).split(" ");
  return (
    <section className="profile" aria-label="Profile">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <span className="photo"><img src={site.photo} alt={`Photo of ${site.name}`} width={56} height={56} /></span>
      <div className="who">
        <h1>
          {site.name}
          <svg className="tick" viewBox="0 0 24 24" role="img" aria-label="Verified">
            <path fill="#1D9BF0" d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z" />
            <path d="m9 12 2 2 4-4" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </h1>
        <p>Updated <time dateTime={builtAt}>{day} {month.slice(0, 3)}<span>{month.slice(3)}</span></time></p>
      </div>
      <div className="resume">
        <Link className="cv" href={site.resume}>Resume</Link>
        <a className="pdf" href={site.resumePdf} target="_blank" rel="noreferrer" aria-label="Open resume as a PDF" title="PDF">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" />
            <path d="M14 2v5a1 1 0 0 0 1 1h5M10 9H8M16 13H8M16 17H8" />
          </svg>
        </a>
        <ThemeToggle />
      </div>
    </section>
  );
}
