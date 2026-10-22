import Image from "next/image";

type Preview =
  | { kind: "profile"; image: string; title: string; subtitle?: string; note?: string }
  | { kind: "banner"; image: string; title: string; note?: string };

// Inline link with a hover card, beny.one style: a profile for people, a banner for projects
export function PreviewLink({
  href,
  children,
  preview,
  icon,
  label,
}: {
  href: string;
  children?: React.ReactNode;
  preview?: Preview;
  /** small logo shown before the link text: an image path or an icon element */
  icon?: string | React.ReactNode;
  /** accessible name when the link shows only its logo */
  label?: string;
}) {
  const external = /^(https?:|mailto:)/.test(href);
  const text = typeof children === "string" ? children : "";
  const split = text.indexOf(" ");
  const first = split === -1 ? text : text.slice(0, split);
  const rest = split === -1 ? null : text.slice(split);
  const host = href.startsWith("http") ? new URL(href).hostname.replace(/^www\./, "") : null;

  return (
    <span className="preview">
      <a
        href={href}
        className="link"
        aria-label={label}
        {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      >
        {icon ? (
          // logo and first word never split across lines
          <span className="whitespace-nowrap">
            <span aria-hidden className={first ? "link-ico" : "link-ico is-solo"}>
              {typeof icon === "string" ? (
                <Image src={icon} alt="" width={16} height={16} className="size-full object-contain" />
              ) : (
                icon
              )}
            </span>
            {first}
          </span>
        ) : null}
        {icon ? rest : children}
      </a>
      {preview && (
        <span
          role="tooltip"
          className="preview-card block w-64 overflow-hidden rounded-xl border border-border bg-surface text-left text-[0.8125rem] leading-snug shadow-[0_12px_32px_-12px_rgba(0,0,0,0.22)]"
        >
          {preview.kind === "banner" ? (
            <>
              <span className="relative block aspect-[1200/630] border-b border-border bg-muted">
                <Image src={preview.image} alt="" fill sizes="256px" className="object-cover" />
              </span>
              <span className="block px-3 py-2.5">
                <span className="block text-foreground">{preview.title}</span>
                {preview.note && <span className="block text-muted-foreground">{preview.note}</span>}
                {host && <span className="mt-1 block font-mono text-[0.6875rem] text-faint">{host}</span>}
              </span>
            </>
          ) : (
            <span className="flex items-center gap-3 p-3">
              <Image
                src={preview.image}
                alt=""
                width={44}
                height={44}
                className="size-11 shrink-0 rounded-full object-cover ring-1 ring-black/5 dark:ring-white/10"
              />
              <span className="min-w-0">
                <span className="block truncate text-foreground">{preview.title}</span>
                {preview.subtitle && (
                  <span className="block truncate text-muted-foreground">{preview.subtitle}</span>
                )}
                {preview.note && <span className="mt-0.5 block text-faint">{preview.note}</span>}
              </span>
            </span>
          )}
        </span>
      )}
    </span>
  );
}
