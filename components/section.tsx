import { cn } from "@/lib/utils";

export function Section({
  title,
  delay = 0,
  className,
  children,
}: {
  title?: string;
  delay?: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className={cn("t-reveal mt-14 first-of-type:mt-0", className)}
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
