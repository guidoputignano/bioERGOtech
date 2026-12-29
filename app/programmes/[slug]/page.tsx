import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { PROGRAMMES, programmeBySlug, type Programme } from "@/lib/programmes";
import { PUBLICATIONS } from "@/lib/publications";
import { personBySlug } from "@/app/people/people";
import { JsonLd, breadcrumbs } from "@/components/json-ld";
import r from "@/app/ribbon.module.css";

export function generateStaticParams() {
  return PROGRAMMES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const p = programmeBySlug(slug);
  if (!p) return {};
  return {
    title: `${p.title} (${p.stage})`,
    description: p.summary,
    alternates: { canonical: `/programmes/${p.slug}` },
    openGraph: {
      title: p.title,
      description: p.summary,
      url: `https://www.bioergotech.org/programmes/${p.slug}`,
    },
  };
}

function Block({
  title,
  paras,
  tone = "default",
}: {
  title: string;
  paras: string[];
  tone?: "default" | "limit";
}) {
  if (!paras.length) return null;
  return (
    <section
      style={{
        marginTop: 52,
        paddingTop: 28,
        borderTop: `1px solid ${tone === "limit" ? "rgba(201,122,78,0.4)" : "rgba(11,31,30,0.12)"}`,
      }}
    >
      <h2
        className={r.h3}
        style={{
          color: tone === "limit" ? "#7f3f1d" : "#0b1f1e",
          marginBottom: 18,
        }}
      >
        {title}
      </h2>
      {paras.length === 1 ? (
        <p className={r.prose}>{paras[0]}</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 14 }}>
          {paras.map((t) => (
            <li
              key={t}
              className={r.prose}
              style={{
                display: "grid",
                gridTemplateColumns: "14px 1fr",
                gap: 12,
                alignItems: "start",
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: 6,
                  height: 6,
                  marginTop: 11,
                  background: tone === "limit" ? "#c97a4e" : "#2ec4b6",
                }}
              />
              <span>{t}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Findings({ rows }: { rows: NonNullable<Programme["findings"]> }) {
  return (
    <div className={r.tableWrap} style={{ marginTop: 24 }}>
      <table className={r.table}>
        <thead>
          <tr>
            <th>Finding</th>
            <th>Value</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <td>{row.label}</td>
              <td style={{ fontWeight: 500, color: "#0b1f1e" }}>{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function ProgrammePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = programmeBySlug(slug);
  if (!p) notFound();

  const paper = p.publicationDoi
    ? PUBLICATIONS.find((pub) => pub.doi === p.publicationDoi)
    : undefined;
  const people = (p.people ?? []).map(personBySlug).filter(Boolean);

  return (
    <div className={r.surface}>
      <JsonLd
        data={breadcrumbs([
          { name: "Research programmes", path: "/programmes" },
          { name: p.title, path: `/programmes/${p.slug}` },
        ])}
      />
      {paper && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "ScholarlyArticle",
            headline: paper.title,
            name: paper.title,
            datePublished: paper.year,
            isPartOf: { "@type": "Periodical", name: paper.venue },
            sameAs: paper.href,
            identifier: paper.doi,
          }}
        />
      )}
      <Navbar />

      <main>
        <section className={r.heroCompact}>
          <div className={r.wrap}>
            <div style={{ maxWidth: 880 }}>
              <Link href="/programmes" className={r.backLink}>
                ← Research programmes
              </Link>
              <div style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap", marginBottom: 16 }}>
                <span className={r.meta}>{p.field}</span>
                <span style={{ fontSize: 14, fontWeight: 500, color: "#007d74" }}>{p.stage}</span>
              </div>
              <h1 className={r.h1} style={{ fontSize: "clamp(38px, 4.6vw, 66px)" }}>
                {p.title}
              </h1>

              {p.regulatoryStatus && (
                <div className={r.limitBox} style={{ marginTop: 28 }}>
                  <strong>Status.</strong> {p.regulatoryStatus}
                </div>
              )}
            </div>
          </div>
        </section>

        <section className={r.band} style={{ paddingTop: 32 }}>
          <div className={r.wrap}>
            <div style={{ maxWidth: 880 }}>
              <Block title="The setting" paras={p.setting} />
              <Block title="What we did" paras={p.whatWeDid} />

              {p.pullQuote && (
                <blockquote className={r.quoteBlock} style={{ marginTop: 40 }}>
                  {p.pullQuote}
                </blockquote>
              )}

              <Block title="What exists now" paras={p.whatExistsNow} />
              {p.findings && <Findings rows={p.findings} />}

              <Block title="What it does not do" paras={p.doesNotDo} tone="limit" />
              <Block title="What has not been established" paras={p.notEstablished} tone="limit" />
              {p.governance && <Block title="Governance" paras={p.governance} />}
              <Block title="Where it goes next" paras={p.whereNext} />

              {p.lookingFor && (
                <section
                  style={{
                    marginTop: 56,
                    background: "#eaf4f2",
                    padding: "32px 32px",
                  }}
                >
                  <h2 className={r.h3} style={{ marginBottom: 12 }}>
                    What we are looking for
                  </h2>
                  <p className={r.prose}>{p.lookingFor}</p>
                  <div style={{ marginTop: 20 }}>
                    <Link href="/contact" className={r.altLink}>
                      Get in touch
                    </Link>
                  </div>
                </section>
              )}

              {paper && (
                <section
                  style={{
                    marginTop: 52,
                    paddingTop: 28,
                    borderTop: "1px solid rgba(11,31,30,0.12)",
                  }}
                >
                  <h2 className={r.h3} style={{ marginBottom: 14 }}>
                    Reference
                  </h2>
                  <p className={r.prose}>
                    {paper.authors}. <em>{paper.title}</em>. {paper.venue} {paper.year}.{" "}
                    <a
                      href={paper.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={r.altLink}
                    >
                      doi:{paper.doi} ↗
                    </a>
                  </p>
                </section>
              )}

              {people.length > 0 && (
                <section
                  style={{
                    marginTop: 48,
                    paddingTop: 28,
                    borderTop: "1px solid rgba(11,31,30,0.12)",
                  }}
                >
                  <h2 className={r.h3} style={{ marginBottom: 16 }}>
                    People on this work
                  </h2>
                  <div className={r.actions}>
                    {people.map((person) => (
                      <Link key={person!.slug} href={`/people/${person!.slug}`} className={r.altLink}>
                        {person!.name}
                      </Link>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
