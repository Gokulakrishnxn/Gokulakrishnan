import type { SVGProps } from "react";

export function GitHubIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden {...props}>
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

export function XIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

// GK monogram: an open G whose tail runs into the K's leg.
// `animated` loops the gk-* keyframes (see globals.css), like a GIF.
export function GKLogo({ animated, className, ...props }: SVGProps<SVGSVGElement> & { animated?: boolean }) {
  return (
    <svg
      viewBox="255 320 470 340"
      fill="currentColor"
      aria-hidden
      className={[animated && "gk-animated", className].filter(Boolean).join(" ")}
      {...props}
    >
      <path className="gk-g" d="M520.1 349.1A170 170 0 1 0 572.2 575L514.2 541.5A103 103 0 1 1 474.9 399.9Z" />
      <path className="gk-arm" d="M637 320H725L610 455H520Z" />
      <path className="gk-leg" d="M430 455H520L695 660H605Z" />
    </svg>
  );
}

// Single-colour marks for inline links; they take the text colour

export function QuarixLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="10 10 90 90" fill="currentColor" aria-hidden {...props}>
      <path d="M50 88A38 38 0 1 1 88 50H66a16 16 0 1 0-16 16Z" />
      <path d="M98 60a38 38 0 0 1-38 38V76a16 16 0 0 0 16-16Z" />
    </svg>
  );
}

export function KivoLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="2 2 28 30" fill="currentColor" aria-hidden {...props}>
      <path
        fillRule="evenodd"
        d="M10 3H22Q29 3 29 10V20Q29 27 22 27H13L5 31V25Q3 23 3 20V10Q3 3 10 3Z M10 11.5a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-3 0v-5a1.5 1.5 0 0 1 1.5-1.5Z M16 7.5a1.5 1.5 0 0 1 1.5 1.5v13a1.5 1.5 0 0 1-3 0V9a1.5 1.5 0 0 1 1.5-1.5Z M22 10a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-3 0v-8A1.5 1.5 0 0 1 22 10Z"
      />
    </svg>
  );
}

// simplified from the Finlio app icon (a paper plane in motion)
export function FinlioLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M3 5.5 21.5 12 3 18.5l4.2-6.5Z" />
    </svg>
  );
}

// simplified from the BNRY "B" mark
export function BnryLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      <path d="M6 4h8a4 4 0 0 1 1.8 7.6M6 4l6.5 5.5M18 15.5a4.5 4.5 0 0 1-4.5 4.5H6l9.8-8.4" />
    </svg>
  );
}

// Blue verified tick next to the name (scalloped badge from Lucide's badge-check)
export function VerifiedBadge(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" role="img" aria-label="Verified" {...props}>
      <path
        fill="#1D9BF0"
        d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"
      />
      <path d="m9 12 2 2 4-4" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
