import Link from "next/link";
import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { softwareProgrammes } from "@/lib/programmes";
import { JsonLd, breadcrumbs } from "@/components/json-ld";
import r from "@/app/ribbon.module.css";

export const metadata: Metadata = {
  title: "Software we have built",
  description:
    "The software artefacts from bioERGOtech Foundation research programmes, each with its stage, what it does not do, and its regulatory status. None is a medical device and none is in use in care.",
  alternates: { canonical: "/agents" },
  openGraph: {
    title: "Software we have built | bioERGOtech Foundation",
    description:
      "Research artefacts, not products. Each one states its stage and its limits.",
    url: "https://www.bioergotech.org/agents",
  },
};

export default function AgentsPage() {
  const items = softwareProgrammes();

  return (
    <div className={r.surface}>
      <JsonLd
        data={breadcrumbs([
          { name: "Research programmes", path: "/programmes" },
          { name: "Software we have built", path: "/agents" },
        ])}
      />
      <Navbar />

      <main>
        <section className={r.heroCompact}>
          <div className={r.wrap}>
            <div style={{ maxWidth: 880 }}>
              <Link href="/programmes" className={r.backLink}>
                ← Research programmes
              </Link>
              <h1 className={r.h1}>Software we have built</h1>
              <p className={r.lead} style={{ marginTop: 22 }}>
                The {items.length} programmes whose artefact is software. Each is a research
                artefact at the stage it has actually reached, linked to its full case study.
              </p>

              <div className={r.limitBox} style={{ marginTop: 28 }}>
                <strong>None of this is a product.</strong> Nothing listed here is CE marked, none
                has been through a conformity assessment, and none is in use in patient care. Where
                a build sat inside EU MDR Annex VIII Rule 11, we state that plainly and stopped
                there rather than deploying behind a disclaimer.
              </div>
            </div>
          </div>
        </section>

        <section className={r.band}>
          <div className={r.wrap}>
            <div className={r.ledger}>
              {items.map((p) => (
                <Link
                  key={p.slug}
                  href={`/programmes/${p.slug}`}
                  className={r.ledgerRow}
                  style={{ gridTemplateColumns: "minmax(0, 0.95fr) minmax(0, 1.35fr) 156px 26px" }}
                >
                  <div>
                    <span className={r.meta} style={{ display: "block", marginBottom: 6 }}>
                      {p.field}
                    </span>
                    <span className={r.ledgerTitle}>{p.title}</span>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <span className={r.ledgerDesc}>{p.summary}</span>
                    {p.regulatoryStatus && (
                      <span style={{ fontSize: 14, color: "#7f3f1d", lineHeight: 1.45 }}>
                        <strong>Status:</strong> {p.regulatoryStatus}
                      </span>
                    )}
                    <span style={{ fontSize: 14, color: "#516a67", lineHeight: 1.45 }}>
                      <strong>Does not do:</strong> {p.doesNotDo[0]}
                    </span>
                  </div>
                  <span className={r.ledgerStage}>{p.stage}</span>
                  <span className={r.ledgerArrow} aria-hidden="true">
                    →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
