import type { Metadata } from "next";
import Script from "next/script";
import { Inter, Newsreader } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Analytics } from "@vercel/analytics/next";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { PreviewClamp } from "@/components/preview-clamp";
import { AnimatedFavicon } from "@/components/animated-favicon";
import { SmoothScroll } from "@/components/smooth-scroll";
import { alternates } from "@/lib/seo";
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
  title: { default: `${site.name} · AI Engineer`, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  keywords: [
    site.name,
    "Gokul",
    "Gokulakrishnxn",
    "AI Engineer",
    "Bnry Labs",
    "Quarix",
    "Finlio",
    "Kivo",
    "PeterOS",
    "Pondicherry",
  ],
  openGraph: {
    title: `${site.name} · AI Engineer`,
    description: site.description,
    url: site.url,
    siteName: site.name,
    locale: "en_US",
    type: "profile",
  },
  twitter: { card: "summary_large_image", creator: `@${site.handle}`, site: `@${site.handle}` },
  robots: { index: true, follow: true, googleBot: { "max-image-preview": "large", "max-snippet": -1 } },
  // the code Google Search Console gives you (HTML tag method), set in Vercel
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
  // canonical URL plus the blog's RSS, so feed readers find it from any page
  alternates: alternates("/"),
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
            {/* the assistant orb is hidden for now; to bring it back, pass
                ask={!!process.env.ANTHROPIC_API_KEY || process.env.NODE_ENV !== "production"} */}
            <Nav />
            <main className="flex-1 pt-10 md:pt-14">{children}</main>
            <Footer />
          </div>
          <PreviewClamp />
          <AnimatedFavicon />
          <SmoothScroll />
          <Analytics />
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
