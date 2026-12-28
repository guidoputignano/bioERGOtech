import type { Metadata } from "next";
import { Newsreader, Public_Sans, IBM_Plex_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import CookieBanner from "@/components/cookie-banner";
import NewsletterPopup from "@/components/newsletter-popup";
import { StructuredData } from "@/components/structured-data";
import { SCRIPT_TRADUTTORI } from "@/lib/traduttori";
import "./globals.css";

// Self-hosted editorial typography via next/font:
// Newsreader for display headlines and long-form editorial prose,
// Public Sans for navigation, UI controls and body text,
// IBM Plex Mono strictly for dates, figure labels, DOIs and metadata.
const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});

const publicSans = Public_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-public-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.bioergotech.org"),
  title: {
    default: "bioERGOtech Foundation: life-sciences research and student training",
    template: "%s | bioERGOtech Foundation",
  },
  description:
    "Fondazione bioERGOtech ETS is a life-sciences research foundation in Taranto, Italy. We support researchers and run free programmes where high-school and university students build digital scientists for health, sport and longevity.",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/favicon.png",
  },
  openGraph: {
    title: "bioERGOtech Foundation: life-sciences research and student training",
    description:
      "Fondazione bioERGOtech ETS is a life-sciences research foundation in Taranto, Italy. We support researchers and run free programmes where high-school and university students build digital scientists.",
    url: "https://www.bioergotech.org",
    siteName: "bioERGOtech Foundation",
    images: [
      {
        url: "https://www.bioergotech.org/assets/images/og-brand.jpg",
        width: 1200,
        height: 630,
        alt: "bioERGOtech Foundation: Biology, therefore technology",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "bioERGOtech Foundation: life-sciences research and student training",
    description:
      "Fondazione bioERGOtech ETS is a life-sciences research foundation in Taranto, Italy. Free training programmes for students alongside life-sciences research and ecosystem support.",
    images: ["https://www.bioergotech.org/assets/images/og-brand.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${newsreader.variable} ${publicSans.variable} ${ibmPlexMono.variable}`}
    >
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
            ICONS & LEGACY STYLES
            Public pages use Lucide icons. Font Awesome remains loaded for
            the member portal, event sub-pages and archived articles.
        ========================================= */}
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css"
        />
        <link rel="stylesheet" href="/assets/css/main.css" />
        <link rel="stylesheet" href="/assets/css/article.css" />
      </head>
      <body className="antialiased">
        <StructuredData />
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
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
