import { cn } from "@/lib/utils";

export function Section({
  title,
  nav,
  delay = 0,
  className,
  children,
}: {
  title?: string;
  /** name shown in the pill nav's section list; gives the section an anchor id */
  nav?: string;
  delay?: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={nav ? nav.toLowerCase().replace(/\s+/g, "-") : undefined}
      data-nav={nav}
      className={cn("t-reveal mt-14 scroll-mt-20 first-of-type:mt-0", className)}
      style={{ "--d": `${delay}ms` } as React.CSSProperties}
    >
      {title && (
        <h2 className="mb-4 border-b border-border pb-2.5 text-[0.8125rem] text-muted-foreground">
          {title}
        </h2>
      )}
      {children}
    </section>
  );
}
