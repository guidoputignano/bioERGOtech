import Link from "next/link";
import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { PROGRAMMES } from "@/lib/programmes";
import { PUBLICATIONS } from "@/lib/publications";
import { JsonLd, breadcrumbs } from "@/components/json-ld";
import r from "@/app/ribbon.module.css";

export const metadata: Metadata = {
  title: "Research programmes",
  description:
    "Every programme the bioERGOtech Foundation is running, at the stage it has actually reached, with what each one does not do and what has not been established stated on its own page.",
  alternates: { canonical: "/programmes" },
  openGraph: {
    title: "Research programmes | bioERGOtech Foundation",
    description:
      "Six programmes, from a published cohort study to work with nothing built yet. Each one states its own limits.",
    url: "https://www.bioergotech.org/programmes",
  },
};

export default function ProgrammesPage() {
  return (
    <div className={r.surface}>
      <JsonLd data={breadcrumbs([{ name: "Research programmes", path: "/programmes" }])} />
      <Navbar />

      <main>
        <section className={r.hero}>
          <div className={r.wrap}>
            <div className={r.split}>
              <div>
                <h1 className={r.h1}>Research programmes</h1>
                <p className={r.lead} style={{ marginTop: 24 }}>
                  Each programme starts from a concrete clinical or health-system problem. Every
                  page states what exists today, what it does not do, and what has not been
                  established.
                </p>
              </div>
              <div style={{ alignSelf: "end" }}>
                <p className={r.prose}>
                  Stage labels are literal: one programme is published, one is awaiting regional
                  approval and not in use in care, and one is still in design.
                </p>
                <div className={r.actions} style={{ marginTop: 24 }}>
                  <Link href="/agents" className={r.altLink}>
                    Software artefacts
                  </Link>
                  <Link href="/navigator" className={r.altLink}>
                    Grant and Funding Navigator
                  </Link>
                  <Link href="/people" className={r.altLink}>
                    Principal investigators
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Full Ledger of 6 Programmes */}
        <section className={r.band}>
          <div className={r.wrap}>
            <div className={r.ledger}>
              {PROGRAMMES.map((p) => (
                <Link key={p.slug} href={`/programmes/${p.slug}`} className={r.ledgerRow}>
                  <div>
                    <span className={r.meta} style={{ display: "block", marginBottom: 6 }}>
                      {p.field}
                    </span>
                    <span className={r.ledgerTitle}>{p.title}</span>
                  </div>
                  <span className={r.ledgerDesc}>{p.summary}</span>
                  <span className={r.ledgerStage}>{p.stage}</span>
                  <span className={r.ledgerArrow} aria-hidden="true">
                    →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Published Record */}
        <section className={r.bandMist}>
          <div className={r.wrap}>
            <div className={r.headerRow}>
              <h2 className={r.h2}>Peer-reviewed publications</h2>
              <p className={r.prose}>
                Direct links to published papers authored by Foundation researchers.
              </p>
            </div>
            <div className={r.cols3} style={{ marginTop: 48 }}>
              {PUBLICATIONS.map((pub) => (
                <a
                  key={pub.doi}
                  href={pub.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={r.ruleItem}
                >
                  <span
                    style={{
                      fontFamily: "var(--font-familjen), sans-serif",
                      fontSize: 24,
                      color: "#007d74",
                    }}
                  >
                    {pub.venue}
                  </span>
                  <span className={r.meta}>{pub.year}</span>
                  <p className={r.prose} style={{ fontSize: 15.5 }}>
                    {pub.title}
                  </p>
                  <span style={{ fontSize: 13.5, fontWeight: 500, marginTop: 4 }}>
                    doi:{pub.doi} ↗
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Bring us a problem */}
        <section className={r.bandDark}>
          <div className={r.wrap}>
            <div className={r.headerRow}>
              <div>
                <h2 className={r.h2Dark}>Bringing us a problem</h2>
                <p className={r.leadDark} style={{ marginTop: 18 }}>
                  Every programme above began with somebody who owned a concrete problem. A useful
                  first message is the question itself rather than a proposal.
                </p>
              </div>
              <div className={r.actions}>
                <Link href="/contact" className={`${r.cta} ${r.ctaOnDark}`}>
                  <span>Start a conversation</span>
                  <span className={r.ctaArrow} aria-hidden="true">
                    <svg viewBox="0 0 20 20" fill="none">
                      <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </span>
                </Link>
                <Link href="/navigator" className={r.altOnDark}>
                  Check grant eligibility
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
