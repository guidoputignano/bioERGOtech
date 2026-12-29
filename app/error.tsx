"use client";

import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import r from "@/app/ribbon.module.css";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className={r.surface}>
      <Navbar />
      <main>
        <section className={r.hero}>
          <div className={r.wrap}>
            <div style={{ maxWidth: 680 }}>
              <span style={{ fontSize: 14.5, fontWeight: 500, color: "#007d74", display: "block", marginBottom: 14 }}>
                Error
              </span>
              <h1 className={r.h1}>Something went wrong.</h1>
              <p className={r.lead} style={{ marginTop: 22 }}>
                This page ran into an unexpected error. Try reloading it, or return to the
                homepage.
              </p>
              <div className={r.actions} style={{ marginTop: 32 }}>
                <button type="button" onClick={reset} className={r.cta}>
                  <span>Try again</span>
                  <span className={r.ctaArrow} aria-hidden="true">
                    <svg viewBox="0 0 20 20" fill="none">
                      <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </span>
                </button>
                <Link href="/" className={r.altLink}>
                  Back to homepage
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
