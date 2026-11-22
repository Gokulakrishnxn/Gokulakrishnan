import Link from "next/link";
import { FileText } from "lucide-react";

/** Header pill: "resume" (the /resume page) | the PDF. */
export function ResumePill() {
  return (
    <div className="flex h-9 shrink-0 items-center rounded-full border border-border pr-1 pl-3.5 text-[0.8125rem]">
      <Link href="/resume" className="text-muted-foreground transition-colors duration-150 hover:text-foreground">
        Resume
      </Link>
      <span aria-hidden className="mx-2.5 h-4 w-px bg-border" />
      <a
        href="/resume.pdf"
        target="_blank"
        rel="noreferrer"
        aria-label="Open résumé (PDF)"
        title="Résumé (PDF)"
        className="grid size-7 place-items-center rounded-full text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground"
      >
        <FileText className="size-3.5" strokeWidth={1.8} />
      </a>
    </div>
  );
}
