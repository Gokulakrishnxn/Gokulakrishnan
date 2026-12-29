import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/theme";
import { awards, contact, person, sections, skills, type Entry } from "@/content/resume";
import { site } from "@/lib/site";
import "./resume.css";

const description = `Resume of ${person.name}, ${person.title}: experience, research, projects, education and skills.`;
export const metadata: Metadata = { title: "Resume", description, openGraph: { title: `Resume, ${site.name}`, description } };

const Section = ({ label, children }: { label: string; children: ReactNode }) => <section className="cv-section"><h2>{label}</h2>{children}</section>;
const Points = ({ of }: { of: string[] }) => <ul className="cv-points">{of.map((point) => <li key={point}>{point}</li>)}</ul>;

function Item({ title, role, when, links, points }: Entry) {
  return (
    <article className="cv-entry">
      <div className="cv-title"><h3>{title}</h3>{when && <span>{when}</span>}</div>
      {role && <p className="cv-role">{role}{links?.map((l) => <span key={l.text}> | <a href={l.href}>{l.text}</a></span>)}</p>}
      {points && <Points of={points} />}
    </article>
  );
}

export default function Resume() {
  return (
    <main className="page cv-page">
      <nav className="cv-bar" aria-label="Resume">
        <Link href="/">← Home</Link>
        <div className="resume">
          <a className="cv" href={site.resumePdf} download={`${site.name}-Resume.pdf`}>Download PDF</a>
          <ThemeToggle />
        </div>
      </nav>

      <header className="cv-head">
        <h1>{person.name}</h1>
        <p>{person.title} | {person.place}</p>
        <ul>{contact.map((c) => <li key={c.text}><a href={c.href}>{c.text}</a></li>)}</ul>
      </header>

      {sections.map(({ label, entries }) => <Section key={label} label={label}>{entries.map((e) => <Item key={e.title} {...e} />)}</Section>)}
      <Section label="Technical Skills">
        <ul className="cv-skills">{skills.map((s) => <li key={s.name}><b>{s.name}:</b> {s.list}</li>)}</ul>
      </Section>
      <Section label="Awards and Leadership"><Points of={awards} /></Section>
    </main>
  );
}
