import type { Metadata } from "next";
import { alternates } from "@/lib/seo";
import { ArrowUpRight, Download, FileText } from "lucide-react";
import { Section } from "@/components/section";
import { EmailLink } from "@/components/email-link";
import { resume } from "@/content/resume";

export const metadata: Metadata = {
  title: "Resume",
  description: "Education, skills, experience, projects and publications.",
  alternates: alternates("/resume"),
};

export default function ResumePage() {
  return (
    <>
      <Section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="sr-only">Resume</h1>
          <p className="text-[0.8125rem] text-muted-foreground">Read it here or grab the PDF.</p>
          <div className="flex gap-2 print:hidden">
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-surface px-3 text-[0.8125rem] transition-colors duration-150 hover:bg-muted"
            >
              <FileText className="size-3.5" />
              View PDF
            </a>
            <a
              href="/resume.pdf"
              download="Gokulakrishnan-Resume.pdf"
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-foreground px-3 text-[0.8125rem] text-background transition-opacity duration-150 hover:opacity-85"
            >
              <Download className="size-3.5" />
              Download PDF
            </a>
          </div>
        </div>
      </Section>

      <Section delay={60} className="mt-12">
        <article className="resume">
          <header className="text-center">
            <h2 className="text-[1.375rem] font-semibold tracking-[-0.02em]">{resume.name}</h2>
            <p className="mt-2 flex flex-wrap justify-center gap-x-2 text-[0.8125rem] text-muted-foreground">
              <span>{resume.location}</span>
              <Sep />
              <EmailLink className="link text-muted-foreground hover:text-foreground" />
              <Sep />
              <a href={`tel:${resume.phone.replace(/\s/g, "")}`} className="link text-muted-foreground hover:text-foreground">
                {resume.phone}
              </a>
            </p>
            <p className="mt-1 flex flex-wrap justify-center gap-x-4 gap-y-0.5 text-[0.8125rem] text-muted-foreground">
              {resume.links.map((link) => (
                <a key={link.href} href={link.href} target="_blank" rel="noreferrer" className="link text-muted-foreground hover:text-foreground">
                  {link.label}
                </a>
              ))}
            </p>
          </header>

          <Block title="Education">
            {resume.education.map((item) => (
              <div key={item.school}>
                <Row title={item.school} when={item.when} />
                <p className="text-muted-foreground">{item.degree}</p>
                <p className="text-muted-foreground">{item.detail}</p>
              </div>
            ))}
          </Block>

          <Block title="Skills">
            <ul className="space-y-1">
              {resume.skills.map((skill) => (
                <li key={skill.label} className="text-muted-foreground">
                  <span className="font-medium text-foreground">{skill.label}:</span> {skill.value}
                </li>
              ))}
            </ul>
          </Block>

          <Block title="Freelance Experience">
            {resume.freelance.map((item) => (
              <div key={item.title}>
                <Row title={item.title} />
                <p className="text-muted-foreground italic">{item.role}</p>
                <Points points={item.points} />
              </div>
            ))}
          </Block>

          <Block title="Academic Projects">
            <div className="space-y-6">
              {resume.projects.map((project) => (
                <div key={project.title}>
                  <Row title={project.title} when={project.when} />
                  <p className="text-muted-foreground italic">
                    {project.venue}
                    <span className="mx-2 text-faint not-italic">|</span>
                    <a
                      href={project.href}
                      target="_blank"
                      rel="noreferrer"
                      className="link inline-flex items-center gap-0.5 text-muted-foreground not-italic"
                    >
                      GitHub
                      <ArrowUpRight className="size-3" />
                    </a>
                  </p>
                  <Points points={project.points} />
                </div>
              ))}
            </div>
          </Block>

          <Block title="Publications">
            <Points points={resume.publications} />
          </Block>

          <Block title="Honors & Leadership">
            <Points points={resume.honors} />
          </Block>
        </article>
      </Section>
    </>
  );
}

function Sep() {
  return (
    <span aria-hidden className="text-faint">
      |
    </span>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h3 className="mb-3 border-b border-border pb-1.5 text-[0.75rem] font-semibold tracking-[0.08em] uppercase">
        {title}
      </h3>
      <div className="text-[0.8125rem] leading-relaxed">{children}</div>
    </section>
  );
}

function Row({ title, when }: { title: string; when?: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4">
      <p className="font-medium">{title}</p>
      {when && <p className="font-mono text-xs text-muted-foreground tabular-nums">{when}</p>}
    </div>
  );
}

function Points({ points }: { points: string[] }) {
  return (
    <ul className="mt-2 space-y-1.5">
      {points.map((point) => (
        <li
          key={point}
          className="relative pl-4 text-muted-foreground before:absolute before:left-0 before:text-faint before:content-['•']"
        >
          {point}
        </li>
      ))}
    </ul>
  );
}
