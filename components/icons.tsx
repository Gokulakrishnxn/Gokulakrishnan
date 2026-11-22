import type { SVGProps } from "react";

export function GitHubIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden {...props}>
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

// LinkedIn "in" mark in brand blue
export function LinkedInLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden {...props}>
      <rect width="24" height="24" rx="4" fill="#0A66C2" />
      <path
        fill="#fff"
        d="M7.1 9.3h-2.6V19h2.6V9.3ZM5.8 5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm13.7 8.3c0-2.6-.6-4.3-3.5-4.3-1.4 0-2.4.8-2.8 1.5V9.3h-2.5V19h2.6v-4.8c0-1.3.2-2.5 1.8-2.5s1.6 1.5 1.6 2.6V19h2.8v-5.7Z"
      />
    </svg>
  );
}

// Gmail's four-colour M (2020 mark)
export function GmailLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="52 42 88 66" aria-hidden {...props}>
      <path fill="#4285f4" d="M58 108h14V74L52 59v43c0 3.32 2.69 6 6 6" />
      <path fill="#34a853" d="M120 108h14c3.32 0 6-2.69 6-6V59l-20 15" />
      <path fill="#fbbc04" d="M120 48v26l20-15v-8c0-7.42-8.47-11.65-14.4-7.2" />
      <path fill="#ea4335" d="M72 74V48l24 18 24-18v26L96 92" />
      <path fill="#c5221f" d="M52 51v8l20 15V48l-5.6-4.2c-5.94-4.45-14.4-.22-14.4 7.2" />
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

export function ClipyLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="2 0 14 18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <path d="M5 16.2V6.6A4 4 0 0 1 13 6.6V10.4A2 2 0 0 1 9 10.4V6.8" />
    </svg>
  );
}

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

// simplified from the Peter orb: a ring holding a wave
export function PeterOSLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M3.06 13C6 10.5 9 15 12 12.5S18 10.5 20.99 12.5A9 9 0 0 1 3.06 13Z" />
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

// OpenAI blossom mark (path from simple-icons 9), single colour
export function OpenAILogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z" />
    </svg>
  );
}
