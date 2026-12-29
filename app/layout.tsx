import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import localFont from "next/font/local";
import { ThemeProvider } from "next-themes";

// Self-host Poppins via next/font for existing portal, auth and event pages.
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

// Self-host Familjen Grotesk and Hanken Grotesk for the shared navigation,
// footer, homepage and public pages.
const familjen = localFont({
  src: "./fonts/familjen-grotesk.woff2",
  weight: "400 700",
  variable: "--font-familjen",
  display: "swap",
});

const hanken = localFont({
  src: "./fonts/hanken-grotesk.woff2",
  weight: "300 700",
  variable: "--font-hanken",
  display: "swap",
});
import CookieBanner from "@/components/cookie-banner";
import NewsletterPopup from "@/components/newsletter-popup";
import { StructuredData } from "@/components/structured-data";
import { SCRIPT_TRADUTTORI } from "@/lib/traduttori";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.bioergotech.org"),
  title: {
    default: "bioERGOtech Foundation: biology, therefore technology",
    template: "%s | bioERGOtech Foundation",
  },
  description:
    "bioERGOtech is a non-profit research foundation in Taranto. We support life-sciences researchers and teach students to build AI agents for health, sport and longevity.",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/favicon.png",
  },
  openGraph: {
    title: "bioERGOtech Foundation: biology, therefore technology",
    description:
      "bioERGOtech is a non-profit research foundation in Taranto. We support life-sciences researchers and teach students to build AI agents for health, sport and longevity.",
    url: "https://www.bioergotech.org",
    siteName: "bioERGOtech Foundation",
    images: [
      {
        url: "https://www.bioergotech.org/assets/images/og-brand.jpg",
        width: 1200,
        height: 630,
        alt: "bioERGOtech Foundation: biology, therefore technology",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "bioERGOtech Foundation: biology, therefore technology",
    description:
      "bioERGOtech is a non-profit research foundation in Taranto. We support life-sciences researchers and teach students to build AI agents for health, sport and longevity.",
    images: ["https://www.bioergotech.org/assets/images/og-brand.jpg"],
  },
};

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
            Poppins is now self-hosted via next/font. Leaflet CSS is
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
      <body className={`antialiased ${poppins.variable} ${familjen.variable} ${hanken.variable}`}>
        <StructuredData />
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <NewsletterPopup />
          <CookieBanner />
        </ThemeProvider>

        {/* Deferred global JS */}
        <script src="/assets/js/main.js" defer />
      </body>
    </html>
  );
}