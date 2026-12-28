import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { PROGRAMMES, programmeBySlug, STAGE_STYLE, type Programme } from "@/lib/programmes";
import { PUBLICATIONS } from "@/lib/publications";
import { personBySlug } from "@/app/people/people";
import { JsonLd, breadcrumbs } from "@/components/json-ld";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";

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
    <section className="mt-10 pt-8 border-t border-[#DDD6C8]">
      <h2
        className={`font-serif text-[1.45rem] font-medium mb-4 ${
          tone === "limit" ? "text-[#A33A20]" : "text-[#171714]"
        }`}
      >
        {title}
      </h2>
      {paras.length === 1 ? (
        <p className="text-[#383630] leading-relaxed text-[1.03rem] m-0">{paras[0]}</p>
      ) : (
        <ul className="flex flex-col gap-3 list-none p-0 m-0">
          {paras.map((t) => (
            <li key={t} className="flex gap-3 text-[#383630] leading-relaxed text-[1rem]">
              <span
                aria-hidden="true"
                className={`shrink-0 mt-2.5 w-1.5 h-1.5 rounded-full ${
                  tone === "limit" ? "bg-[#A33A20]" : "bg-[#00665F]"
                }`}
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
    <div className="mt-6 overflow-x-auto bg-white border border-[#DDD6C8] rounded-[6px] p-5">
      <table className="w-full text-left border-collapse min-w-[460px]">
        <thead>
          <tr>
            <th className="font-mono text-[0.7rem] uppercase tracking-[0.07em] text-[#6E6B62] pb-3 pr-6">
              Finding
            </th>
            <th className="font-mono text-[0.7rem] uppercase tracking-[0.07em] text-[#6E6B62] pb-3">
              Value
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label} className="border-t border-[#E6E0D3]">
              <td className="py-3 pr-6 text-[0.94rem] text-[#383630]">{r.label}</td>
              <td className="py-3 font-mono text-[0.86rem] font-medium text-[#171714]">
                {r.value}
              </td>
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

  const badge = STAGE_STYLE[p.stage];
  const paper = p.publicationDoi
    ? PUBLICATIONS.find((pub) => pub.doi === p.publicationDoi)
    : undefined;
  const people = (p.people ?? []).map(personBySlug).filter(Boolean);

  return (
    <div className="bg-[#F3EEE3] text-[#171714] min-h-screen">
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
        <article className="pt-32 pb-20">
          <div className="max-w-[780px] mx-auto px-6">
            <Link
              href="/programmes"
              className="inline-flex items-center gap-1.5 text-[0.86rem] font-semibold text-[#00665F] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Research programmes</span>
            </Link>

            <div className="flex items-center gap-3 mt-7 flex-wrap">
              <span className="font-mono text-[0.72rem] uppercase tracking-[0.07em] text-[#6E6B62]">
                {p.field}
              </span>
              <span
                className="font-mono text-[0.7rem] font-medium px-2.5 py-0.5 rounded-[3px]"
                style={{ background: badge.bg, color: badge.color }}
              >
                {p.stage}
              </span>
            </div>

            <h1 className="font-serif text-[2.2rem] sm:text-[3rem] font-medium text-[#171714] mt-4 mb-6 leading-[1.1] tracking-tight">
              {p.title}
            </h1>

            {p.regulatoryStatus && (
              <div className="p-4 bg-[#F9EAE5]/65 border border-[#A33A20]/25 border-l-[3px] border-l-[#A33A20] rounded-r-[4px] text-[0.9rem] leading-relaxed text-[#383630]">
                <strong className="text-[#A33A20]">Regulatory status:</strong>{" "}
                {p.regulatoryStatus}
              </div>
            )}

            <Block title="The setting" paras={p.setting} />
            <Block title="What we did" paras={p.whatWeDid} />

            {p.pullQuote && (
              <blockquote className="mt-8 pl-5 py-1 border-l-[3px] border-[#00665F] font-serif italic text-[1.18rem] leading-relaxed text-[#171714]">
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
              <section className="mt-10 p-6 bg-[#E3F1EF] border border-[#00665F]/25 rounded-[6px]">
                <h2 className="font-serif text-[1.3rem] font-medium text-[#171714] mb-2">
                  What we are looking for
                </h2>
                <p className="text-[0.95rem] text-[#383630] leading-relaxed mb-4">
                  {p.lookingFor}
                </p>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-1.5 text-[0.88rem] font-semibold text-[#004E48] hover:underline"
                >
                  <span>Get in touch</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </section>
            )}

            {paper && (
              <section className="mt-10 pt-8 border-t border-[#DDD6C8]">
                <h2 className="font-serif text-[1.35rem] font-medium text-[#171714] mb-3">
                  Reference
                </h2>
                <p className="text-[0.95rem] text-[#383630] leading-relaxed m-0">
                  {paper.authors}. <em>{paper.title}</em>. {paper.venue} {paper.year}.{" "}
                  <a
                    href={paper.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[0.82rem] font-medium text-[#00665F] inline-flex items-center gap-1 hover:underline"
                  >
                    doi:{paper.doi}
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </p>
              </section>
            )}

            {people.length > 0 && (
              <section className="mt-10 pt-8 border-t border-[#DDD6C8]">
                <h2 className="font-serif text-[1.35rem] font-medium text-[#171714] mb-4">
                  People on this work
                </h2>
                <div className="flex flex-wrap gap-3">
                  {people.map((person) => (
                    <Link
                      key={person!.slug}
                      href={`/people/${person!.slug}`}
                      className="inline-flex items-center gap-1.5 text-[0.86rem] font-semibold px-4 py-2 rounded-[4px] bg-white border border-[#DDD6C8] hover:border-[#00665F] text-[#171714] transition-colors"
                    >
                      <span>{person!.name}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#00665F]" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
