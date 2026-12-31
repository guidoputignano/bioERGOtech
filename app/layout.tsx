import type { Metadata, Viewport } from "next";
import { Geist, Poppins } from "next/font/google";
import { ThemeProvider } from "next-themes";
import CookieBanner from "@/components/cookie-banner";
import GoogleSignUpEvent from "@/components/google-sign-up-event";
import NewsletterPopup from "@/components/newsletter-popup";
import { StructuredData } from "@/components/structured-data";
import { SITE } from "@/lib/home/copia";
import { SCRIPT_TRADUTTORI } from "@/lib/traduttori";
import "./globals.css";

// Self-hosted via next/font: no render-blocking Google Fonts request and no
// layout shift. Each one is a CSS variable, so every stylesheet can use it.
//   --font-sans     Geist, the one family of the whole site: a variable font,
//                   so headlines, text and figures differ by weight and
//                   tracking (components/site/editorial.module.css)
//   --font-poppins  the previous font, still named by the portal stylesheet
//                   and a few older components. Not preloaded: the browser
//                   fetches it only on the pages that use it.
const geist = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.bioergotech.org"),
  title: {
    default: SITE.title,
    template: "%s | bioERGOtech Foundation",
  },
  description: SITE.description,
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/favicon.png",
  },
  openGraph: {
    title: SITE.ogTitle,
    description: SITE.ogDescription,
    url: "https://www.bioergotech.org",
    siteName: "bioERGOtech Foundation",
    images: [SITE.ogImage],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.ogTitle,
    description: SITE.ogDescription,
    images: [SITE.ogImage],
  },
};

// The browser chrome takes the white of the header.
export const viewport: Viewport = { themeColor: "#FFFFFF" };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Before anything else: keeps React working when Google Translate
            or an extension rewrites the page's text (lib/traduttori.ts). */}
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TRADUTTORI }} />
        {/* =========================================
            TRACKING
            Google Analytics e Google Ads NON si caricano qui: li carica
            il banner dei cookie (components/cookie-banner.tsx) solo dopo
            il consenso, e il tag pubblicitario mai nelle pagine del corso
            e delle aree riservate, usate anche da studenti minorenni.
        ========================================= */}

        {/* =========================================
            ICONS & STYLES
            Fonts are self-hosted via next/font (above). Leaflet CSS is
            scoped to the member map component that uses it.
        ========================================= */}
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css"
        />
        <link rel="stylesheet" href="/assets/css/main.css" />
        <link rel="stylesheet" href="/assets/css/article.css" />
      </head>
      <body className={`antialiased ${geist.variable} ${poppins.variable}`}>
        <StructuredData />
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
          scriptProps={{ "data-cfasync": "false" }}
        >
          {children}
          <NewsletterPopup />
          <CookieBanner />
          {/* After the banner, which creates window.gtag. */}
          <GoogleSignUpEvent />
        </ThemeProvider>

        {/* Deferred global JS */}
        <script src="/assets/js/main.js" defer />
      </body>
    </html>
  );
}