import type { Metadata } from "next";
import Script from "next/script";
import { Inter, Newsreader } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { AcsahPanel } from "@/components/acsah/ask-acsah";
import { PreviewClamp } from "@/components/preview-clamp";
import { ClickSound } from "@/components/click-sound";
import { AnimatedFavicon } from "@/components/animated-favicon";
import { AnimatedTitle } from "@/components/animated-title";
import { site } from "@/lib/site";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: "italic",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s · ${site.name}` },
  description: site.description,
  openGraph: {
    title: site.name,
    description: site.description,
    url: site.url,
    siteName: site.name,
    images: ["/gokul.jpg"],
    type: "website",
  },
  twitter: { card: "summary", creator: `@${site.handle}` },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${newsreader.variable}`}
    >
      <body className="min-h-dvh">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <div className="mx-auto flex min-h-dvh max-w-[36.375rem] flex-col px-4 pt-8 pb-10 md:px-4">
            <Nav />
            <main className="flex-1 pt-14 md:pt-20">{children}</main>
            <Footer />
          </div>
          <AcsahPanel />
          <PreviewClamp />
          <ClickSound />
          <AnimatedFavicon />
          <AnimatedTitle />
          {/* Umami analytics (cookieless). Production builds only, so local dev isn't counted */}
          {process.env.NODE_ENV === "production" && (
            <Script
              defer
              src="https://cloud.umami.is/script.js"
              data-website-id={site.umamiWebsiteId}
              strategy="afterInteractive"
            />
          )}
        </ThemeProvider>
      </body>
    </html>
  );
}
