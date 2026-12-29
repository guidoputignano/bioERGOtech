import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import r from "@/app/ribbon.module.css";

export default function NotFound() {
  return (
    <div className={r.surface}>
      <Navbar />
      <main>
        <section className={r.hero}>
          <div className={r.wrap}>
            <div style={{ maxWidth: 680 }}>
              <span style={{ fontSize: 14.5, fontWeight: 500, color: "#1A2332", display: "block", marginBottom: 14 }}>
                404
              </span>
              <h1 className={r.h1}>Page not found.</h1>
              <p className={r.lead} style={{ marginTop: 22 }}>
                The address you followed does not exist on bioergotech.org. You can head back to
                the homepage, start the free Agentic AI course, or explore our research programmes.
              </p>
              <div className={r.actions} style={{ marginTop: 32 }}>
                <Link href="/" className={r.cta}>
                  <span>Back to homepage</span>
                  <span className={r.ctaArrow} aria-hidden="true">
                    <svg viewBox="0 0 20 20" fill="none">
                      <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </span>
                </Link>
                <Link href="/courses/agentic-ai" className={r.altLink}>
                  AI course
                </Link>
                <Link href="/programmes" className={r.altLink}>
                  Research programmes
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
