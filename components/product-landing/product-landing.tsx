import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { GitHubIcon } from "@/components/icons";
import { CopyCommand } from "./copy-command";
import styles from "./landing.module.css";

export type LandingAction = { label: string; href: string; kind: "primary" | "github" | "link" };

/** A product's landing page, laid out like the Clipy page. */
export function ProductLanding({
  name,
  icon,
  lead,
  actions,
  note,
  stage,
  command,
  features,
  why,
}: {
  name: string;
  icon: string;
  lead: string;
  actions: LandingAction[];
  /** the small print under the buttons */
  note?: string;
  stage?: ReactNode;
  command?: { title: string; command: string; note?: string };
  features: { title: string; body: string }[];
  why: ReactNode;
}) {
  return (
    <article className={styles.page}>
      <Link className="link text-xs text-muted-foreground" href="/#building">
        ← Building
      </Link>

      <header className={`${styles.hero} t-reveal`}>
        <Image className={styles.icon} src={icon} width={76} height={76} alt="" priority unoptimized />
        <h1>{name}</h1>
        <p>{lead}</p>
        <div className={styles.actions}>
          {actions.map((a) => {
            const external = a.href.startsWith("http");
            const props = external ? { target: "_blank", rel: "noreferrer" } : {};
            if (a.kind === "primary") {
              return (
                <a key={a.href} className={styles.get} href={a.href} {...props}>
                  {a.label}
                  <ArrowUpRight size={15} aria-hidden />
                </a>
              );
            }
            return (
              <a key={a.href} className={styles.more} href={a.href} {...props}>
                {a.kind === "github" && <GitHubIcon className="size-3.5" />}
                {a.label} <ChevronRight size={14} aria-hidden />
              </a>
            );
          })}
        </div>
        {note && <p className={styles.req}>{note}</p>}
      </header>

      {stage}

      {command && (
        <section className={styles.command}>
          <h2>{command.title}</h2>
          <CopyCommand command={command.command} />
          {command.note && <p>{command.note}</p>}
        </section>
      )}

      {features.length > 0 && (
        <section className={styles.features}>
          {features.map((f) => (
            <div key={f.title}>
              <h3>{f.title}</h3>
              <p>{f.body}</p>
            </div>
          ))}
        </section>
      )}

      <section className={styles.section}>
        <h2>Why I built it</h2>
        {why}
      </section>
    </article>
  );
}
