import type { Metadata, Viewport } from "next";
import { Albert_Sans, Nothing_You_Could_Do } from "next/font/google";
import type { ReactNode } from "react";
import { Reveal } from "@/components/reveal";
import { ThemeSync } from "@/components/theme";
import { site } from "@/lib/site";
import { PAPER, themeScript } from "@/lib/theme";
import "./globals.css";

const sans = Albert_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-sans" });
const hand = Nothing_You_Could_Do({ subsets: ["latin"], weight: "400", variable: "--font-hand" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}, AI engineer`, template: `%s, ${site.name}` },
  description: site.description,
  openGraph: { siteName: site.name, type: "website", locale: "en_IN" },
  twitter: { card: "summary", creator: "@Gokulakrishnxn" },
};
export const viewport: Viewport = { colorScheme: "light dark" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${hand.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content={PAPER.light} />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <div className="topfade" aria-hidden />
        {children}
        <Reveal />
        <ThemeSync />
        <noscript><style>{`.note span{clip-path:none!important}.note path{stroke-dashoffset:0!important}`}</style></noscript>
      </body>
    </html>
  );
}
