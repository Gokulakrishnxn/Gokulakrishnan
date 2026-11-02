import type { Metadata } from "next";
import { Globe } from "lucide-react";
import { FinlioLogo, GitHubIcon, KivoLogo, PeterOSLogo, QuarixLogo } from "@/components/icons";
import { works, type Work } from "@/content/works";
import { alternates } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Works",
  description: "Things I've built and am building, why I built them, and what they run on.",
  alternates: alternates("/works"),
};

const LOGOS: Record<Work["slug"], React.ComponentType<{ className?: string }>> = {
  finlio: FinlioLogo,
  kivo: KivoLogo,
  peteros: PeterOSLogo,
  quarix: QuarixLogo,
};

// one plain page, like the blog: each project is its logo, a line on what it is,
// why I built it, and the stack
export default function WorksPage() {
  return (
    <div className="t-reveal">
      <h1 className="text-[0.9375rem] font-medium">Works</h1>
      <p className="mt-1 text-muted-foreground">Things I&apos;ve built and am building, and why.</p>

      <ul className="mt-10 divide-y divide-border">
        {works.map((work) => {
          const Logo = LOGOS[work.slug];
          return (
            <li key={work.slug} id={work.slug} className="scroll-mt-24 py-8 first:pt-0 last:pb-0">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden
                  className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border text-foreground"
                >
                  <Logo className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-sm font-medium">{work.name}</h2>
                  <p className="text-[0.8125rem] text-muted-foreground">{work.status}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {work.links.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={link.kind === "github" ? `${work.name} on GitHub` : `${work.name} website`}
                      title={link.kind === "github" ? "GitHub" : new URL(link.href).host.replace(/^www\./, "")}
                      className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:text-foreground"
                    >
                      {link.kind === "github" ? (
                        <GitHubIcon className="size-4" />
                      ) : (
                        <Globe className="size-4" strokeWidth={1.9} />
                      )}
                    </a>
                  ))}
                </div>
              </div>

              <p className="mt-4">{work.description}</p>

              <h3 className="mt-4 text-[0.8125rem] text-muted-foreground">Why I built it</h3>
              <p className="mt-1 text-muted-foreground">{work.why}</p>

              <p className="mt-4 flex flex-wrap gap-x-2 gap-y-1 font-mono text-[0.75rem] text-muted-foreground">
                <span className="text-faint">{work.stack.label}:</span>
                {work.stack.items.join(" · ")}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
