import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { PEOPLE, personBySlug } from "../people";
import { publicationsFor } from "@/lib/publications";
import { JsonLd, breadcrumbs } from "@/components/json-ld";
import r from "@/app/ribbon.module.css";

export function generateStaticParams() {
  return PEOPLE.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const person = personBySlug(slug);
  if (!person) return {};
  return {
    title: `${person.name}: ${person.role}, bioERGOtech Foundation`,
    description: person.summary,
    alternates: { canonical: `/people/${person.slug}` },
  };
}

export default async function PersonPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const person = personBySlug(slug);
  if (!person) notFound();

  const papers = publicationsFor(person.slug);
  const BASE = "https://www.bioergotech.org";
  const personLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${BASE}/people/${person.slug}`,
    name: person.name,
    jobTitle: person.role,
    description: person.summary,
    image: `${BASE}${person.photo}`,
    url: `${BASE}/people/${person.slug}`,
    ...(person.email ? { email: person.email } : {}),
    affiliation: person.affiliations.map((a) => ({
      "@type": "Organization",
      name: a,
    })),
    ...(papers.length
      ? {
          subjectOf: papers.map((pub) => ({
            "@type": "ScholarlyArticle",
            headline: pub.title,
            name: pub.title,
            datePublished: pub.year,
            isPartOf: { "@type": "Periodical", name: pub.venue },
            sameAs: pub.href,
            identifier: pub.doi,
          })),
        }
      : {}),
  };

  return (
    <div className={r.surface}>
      <JsonLd data={personLd} />
      <JsonLd
        data={breadcrumbs([
          { name: "People", path: "/people" },
          { name: person.name, path: `/people/${person.slug}` },
        ])}
      />
      <Navbar />

      <main>
        <section className={r.heroCompact}>
          <div className={r.wrap}>
            <Link href="/people" className={r.backLink}>
              ← People
            </Link>
            <div className={r.splitReverse} style={{ alignItems: "start" }}>
              <div style={{ maxWidth: 280 }}>
                <div className={r.photoFrame} style={{ aspectRatio: "1 / 1" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={person.photo}
                    alt={`${person.name}, ${person.role} at the bioERGOtech Foundation`}
                  />
                </div>
              </div>

              <div>
                <h1 className={r.h1} style={{ fontSize: "clamp(40px, 4.8vw, 68px)" }}>
                  {person.name}
                </h1>
                <p style={{ fontSize: 19, fontWeight: 500, color: "#007d74", marginTop: 10 }}>
                  {person.role}
                </p>
                <ul style={{ listStyle: "none", padding: 0, margin: "20px 0 0", display: "flex", flexDirection: "column", gap: 6 }}>
                  {person.affiliations.map((a) => (
                    <li key={a} className={r.meta} style={{ fontSize: 16 }}>
                      {a}
                    </li>
                  ))}
                </ul>
                {person.email && (
                  <div style={{ marginTop: 24 }}>
                    <a href={`mailto:${person.email}`} className={r.altLink}>
                      {person.email}
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className={r.bandMist}>
          <div className={r.wrap}>
            <div style={{ maxWidth: 820 }}>
              <h2 className={r.h2}>Research focus</h2>
              <div style={{ marginTop: 26, display: "flex", flexDirection: "column", gap: 18 }}>
                {person.focus.map((para) => (
                  <p key={para.slice(0, 24)} className={r.prose}>
                    {para}
                  </p>
                ))}
              </div>
              <div style={{ marginTop: 28 }}>
                <Link href="/programmes" className={r.altLink}>
                  See the Foundation&apos;s research programmes
                </Link>
              </div>
            </div>
          </div>
        </section>

        {papers.length > 0 && (
          <section className={r.band}>
            <div className={r.wrap}>
              <h2 className={r.h2}>Publications</h2>
              <div className={r.ledger} style={{ marginTop: 36 }}>
                {papers.map((pub) => (
                  <a
                    key={pub.doi}
                    href={pub.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={r.ledgerRow}
                    style={{ gridTemplateColumns: "240px minmax(0, 1fr) 150px 24px" }}
                  >
                    <div>
                      <span style={{ display: "block", fontFamily: "var(--font-familjen), sans-serif", fontSize: 22, color: "#007d74" }}>
                        {pub.venue}
                      </span>
                      <span className={r.meta}>{pub.year}</span>
                    </div>
                    <div>
                      <span className={r.ledgerTitle} style={{ fontSize: 21, display: "block" }}>
                        {pub.title}
                      </span>
                      <span className={r.meta} style={{ display: "block", marginTop: 6 }}>
                        {pub.authors}
                      </span>
                    </div>
                    <span className={r.ledgerStage} style={{ fontSize: 13 }}>
                      doi:{pub.doi}
                    </span>
                    <span className={r.ledgerArrow} aria-hidden="true">
                      ↗
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
