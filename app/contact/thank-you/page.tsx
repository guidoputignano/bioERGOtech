import Link from "next/link";
import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import r from "@/app/ribbon.module.css";

export const metadata: Metadata = {
  title: "Thank You",
  description: "Thank you for contacting the bioERGOtech Foundation.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/contact/thank-you" },
};

export default function ContactThankYouPage() {
  return (
    <div className={r.surface}>
      <Navbar />

      <main>
        <section className={r.hero}>
          <div className={r.wrap}>
            <div style={{ maxWidth: 680 }}>
              <h1 className={r.h1}>Message sent.</h1>
              <p className={r.lead} style={{ marginTop: 22 }}>
                Thank you for writing to Fondazione bioERGOtech ETS. We have received your message
                and typically reply within 1 to 2 business days.
              </p>
              <div className={r.actions} style={{ marginTop: 34 }}>
                <Link href="/courses/agentic-ai" className={r.cta}>
                  <span>Explore the AI course</span>
                  <span className={r.ctaArrow} aria-hidden="true">
                    <svg viewBox="0 0 20 20" fill="none">
                      <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </span>
                </Link>
                <Link href="/" className={r.altLink}>
                  Back to home
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
