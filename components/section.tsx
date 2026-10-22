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
      className={cn("t-reveal mt-16 first:mt-0", className)}
      style={{ "--d": `${delay}ms` } as React.CSSProperties}
    >
      {title && (
        <h2 className="mb-3 border-b border-border pb-2 text-sm text-muted-foreground">
          {title}
        </h2>
      )}
      {children}
    </section>
  );
}
