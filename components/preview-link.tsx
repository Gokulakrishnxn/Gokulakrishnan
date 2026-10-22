// Inline link with a small hover card, beny.one style
export function PreviewLink({
  href,
  children,
  title,
  note,
}: {
  href: string;
  children: React.ReactNode;
  title?: string;
  note?: string;
}) {
  const external = /^(https?:|mailto:)/.test(href);
  const host = external && href.startsWith("http") ? new URL(href).hostname.replace(/^www\./, "") : null;

  return (
    <span className="preview">
      <a
        href={href}
        className="link"
        {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      >
        {children}
      </a>
      {(title || note) && (
        <span
          role="tooltip"
          className="preview-card rounded-lg border border-border bg-surface px-3 py-2 text-left text-[0.8125rem] leading-snug shadow-[0_8px_24px_-8px_rgba(0,0,0,0.14)]"
        >
          {title && <span className="block text-foreground">{title}</span>}
          {note && <span className="block text-muted-foreground">{note}</span>}
          {host && <span className="mt-1 block font-mono text-[0.6875rem] text-faint">{host}</span>}
        </span>
      )}
    </span>
  );
}
