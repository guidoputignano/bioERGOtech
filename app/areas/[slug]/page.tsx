import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { areaById, areasWithPages } from "@/lib/areas";
import { teamForArea } from "@/lib/team";
import { personBySlug } from "@/app/people/people";
import { publicationsFor } from "@/lib/publications";
import { JsonLd, breadcrumbs } from "@/components/json-ld";
import r from "@/app/ribbon.module.css";

export function generateStaticParams() {
  return areasWithPages().map((a) => ({ slug: a.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const area = areaById(slug);
  if (!area?.page) return {};
  return {
    title: `${area.label}: research at the bioERGOtech Foundation`,
    description: area.page.lead,
    alternates: { canonical: `/areas/${area.id}` },
  };
}

export default async function AreaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const area = areaById(slug);
  if (!area?.page) notFound();

  const { lead, focus, methods, methodsNote, piSlug, figure, methodsFigure } = area.page;
  const pi = personBySlug(piSlug);
  const team = teamForArea(area.id).filter((m) => m.name !== pi?.name);
  const papers = pi ? publicationsFor(pi.slug) : [];

  return (
    <div className={r.surface}>
      <JsonLd
        data={breadcrumbs([
          { name: "Areas we work in", path: "/build-with-us" },
          { name: area.label, path: `/areas/${area.id}` },
        ])}
      />
      <Navbar />

      <main>
        <section className={r.heroCompact}>
          <div className={r.wrap}>
            <div style={{ maxWidth: 920 }}>
              <Link href="/build-with-us#ventures" className={r.backLink}>
                ← Areas we work in
              </Link>
              <h1 className={r.h1}>{area.label}</h1>
              <p className={r.lead} style={{ marginTop: 22 }}>
                {lead}
              </p>
            </div>

            {figure && (
              <figure style={{ margin: "44px 0 0", maxWidth: 1040 }}>
                <Image
                  src={figure.src}
                  alt={figure.alt}
                  width={figure.width}
                  height={figure.height}
                  sizes="(max-width: 1024px) 100vw, 1040px"
                  style={{ width: "100%", height: "auto", display: "block" }}
                  priority
                />
                <figcaption className={r.meta} style={{ marginTop: 14, lineHeight: 1.5 }}>
                  {figure.caption}{" "}
                  <a
                    href={figure.creditHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={r.altLink}
                    style={{ fontSize: 14 }}
                  >
                    {figure.credit} ↗
                  </a>
                </figcaption>
              </figure>
            )}
          </div>
        </section>

        {/* Focus */}
        <section className={r.bandMist}>
          <div className={r.wrap}>
            <div style={{ maxWidth: 820 }}>
              <h2 className={r.h2}>What we work on</h2>
              <div style={{ marginTop: 28, display: "flex", flexDirection: "column", gap: 18 }}>
                {focus.map((para) => (
                  <p key={para.slice(0, 24)} className={r.prose}>
                    {para}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Methods */}
        <section className={r.band}>
          <div className={r.wrap}>
            <div className={r.headerRow}>
              <h2 className={r.h2}>Methods</h2>
              <p className={r.prose}>{methodsNote}</p>
            </div>

            <div className={r.cols2} style={{ marginTop: 48 }}>
              {methods.map((m) => (
                <div key={m.name} className={r.ruleItem}>
                  <h3 className={r.h3} style={{ fontSize: 23 }}>
                    {m.name}
                  </h3>
                  <p className={r.meta} style={{ lineHeight: 1.55 }}>
                    {m.useFor}
                  </p>
                </div>
              ))}
            </div>

            {methodsFigure && (
              <figure style={{ margin: "52px 0 0", maxWidth: 920 }}>
                <Image
                  src={methodsFigure.src}
                  alt={methodsFigure.alt}
                  width={methodsFigure.width}
                  height={methodsFigure.height}
                  sizes="(max-width: 1024px) 100vw, 920px"
                  style={{ width: "100%", height: "auto", display: "block" }}
                />
                <figcaption className={r.meta} style={{ marginTop: 14, lineHeight: 1.5 }}>
                  {methodsFigure.caption}{" "}
                  <a
                    href={methodsFigure.creditHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={r.altLink}
                    style={{ fontSize: 14 }}
                  >
                    {methodsFigure.credit} ↗
                  </a>
                </figcaption>
              </figure>
            )}
          </div>
        </section>

        {/* Principal Investigator */}
        {pi && (
          <section className={r.bandMist}>
            <div className={r.wrap}>
              <h2 className={r.h2} style={{ marginBottom: 36 }}>
                Principal investigator
              </h2>
              <Link
                href={`/people/${pi.slug}`}
                style={{
                  display: "grid",
                  gridTemplateColumns: "120px minmax(0, 1fr)",
                  gap: 28,
                  alignItems: "start",
                  maxWidth: 820,
                  borderTop: "1px solid rgba(11,31,30,0.12)",
                  paddingTop: 28,
                }}
              >
                <div style={{ width: 120, height: 120, overflow: "hidden" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={pi.photo}
                    alt={`${pi.name}, ${pi.role}`}
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                </div>
                <div>
                  <h3 className={r.h3} style={{ fontSize: 28 }}>
                    {pi.name}
                  </h3>
                  <span style={{ display: "block", fontSize: 15, fontWeight: 500, color: "#007d74", marginTop: 4 }}>
                    {pi.role}
                  </span>
                  <p className={r.prose} style={{ marginTop: 12, fontSize: 16 }}>
                    {pi.summary}
                  </p>
                  <span style={{ display: "inline-block", marginTop: 14, fontSize: 14.5, fontWeight: 500, color: "#007d74" }}>
                    {papers.length} {papers.length === 1 ? "publication" : "publications"} and research focus →
                  </span>
                </div>
              </Link>
            </div>
          </section>
        )}

        {/* Team */}
        {team.length > 0 && (
          <section className={r.band}>
            <div className={r.wrap}>
              <h2 className={r.h2} style={{ marginBottom: 40 }}>
                People in this area
              </h2>
              <div className={r.cols3}>
                {team.map((m) => (
                  <div key={m.name} className={r.ruleItem}>
                    <div style={{ width: 84, height: 84, overflow: "hidden", marginBottom: 8 }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={m.img}
                        alt={`${m.name}, ${m.role}`}
                        loading="lazy"
                        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                      />
                    </div>
                    <h3 className={r.h3} style={{ fontSize: 22 }}>
                      {m.name}
                    </h3>
                    <span style={{ fontSize: 14.5, fontWeight: 500, color: "#007d74" }}>
                      {m.role}
                      {m.group ? ` · ${m.group}` : ""}
                    </span>
                    <p className={r.meta} style={{ lineHeight: 1.5 }}>
                      {m.desc}
                    </p>
                    {m.href && (
                      <Link href={m.href} className={r.altLink} style={{ width: "fit-content", fontSize: 14 }}>
                        Research and publications
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Closing */}
        <section className={r.bandDark}>
          <div className={r.wrap}>
            <div className={r.headerRow}>
              <div>
                <h2 className={r.h2Dark}>Working on something close to this?</h2>
                <p className={r.leadDark} style={{ marginTop: 16 }}>
                  We are looking for collaborators, not customers. If one of the questions above is
                  one you already work on, write to us.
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
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

export const dynamicParams = false;
