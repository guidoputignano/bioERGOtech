import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { PEOPLE, personBySlug } from "../people";
import { publicationsFor } from "@/lib/publications";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd, breadcrumbs } from "@/components/json-ld";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";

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
    <div className="bg-[#F3EEE3] text-[#171714] min-h-screen">
      <JsonLd data={personLd} />
      <JsonLd
        data={breadcrumbs([
          { name: "People", path: "/people" },
          { name: person.name, path: `/people/${person.slug}` },
        ])}
      />
      <Navbar />
      <main>
        <header className="pt-32 pb-16 border-b border-[#DDD6C8]">
          <div className="max-w-[1240px] mx-auto px-6">
            <Link
              href="/people"
              className="inline-flex items-center gap-1.5 text-[0.86rem] font-semibold text-[#00665F] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Principal investigators</span>
            </Link>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start mt-8">
              <div className="md:col-span-3">
                <Image
                  src={person.photo}
                  alt={`${person.name}, ${person.role} at the bioERGOtech Foundation`}
                  width={320}
                  height={320}
                  sizes="(max-width: 768px) 60vw, 260px"
                  className="w-full max-w-[240px] rounded-[6px] border border-[#DDD6C8] object-cover"
                  priority
                />
              </div>
              <div className="md:col-span-9">
                <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#00665F] mb-2">
                  {person.role}
                </p>
                <h1 className="font-serif text-[2.4rem] sm:text-[3.2rem] font-medium text-[#171714] leading-[1.08] mb-5">
                  {person.name}
                </h1>
                <ul className="flex flex-col gap-1.5 mb-7 list-none p-0">
                  {person.affiliations.map((a) => (
                    <li key={a} className="text-[0.95rem] text-[#525049]">
                      {a}
                    </li>
                  ))}
                </ul>
                {person.email && (
                  <a href={`mailto:${person.email}`} className="btn-outline">
                    {person.email}
                  </a>
                )}
              </div>
            </div>
          </div>
        </header>

        <section className="py-16 bg-[#FAF7F0] border-b border-[#DDD6C8]">
          <div className="max-w-[1240px] mx-auto px-6">
            <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-3">
              Work
            </p>
            <h2 className="font-serif text-[2rem] font-medium text-[#171714] mb-6">
              Research focus
            </h2>
            <div className="max-w-3xl flex flex-col gap-5">
              {person.focus.map((para, i) => (
                <p
                  key={para.slice(0, 24)}
                  className={
                    i === 0
                      ? "text-[1.12rem] text-[#171714] leading-relaxed m-0"
                      : "text-[1rem] text-[#525049] leading-relaxed m-0"
                  }
                >
                  {para}
                </p>
              ))}
            </div>
            <Link
              href="/programmes"
              className="inline-flex items-center gap-1.5 font-semibold text-[#00665F] mt-8 hover:underline"
            >
              <span>The Foundation&apos;s research programmes</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {papers.length > 0 && (
          <section className="py-16 bg-white">
            <div className="max-w-[1240px] mx-auto px-6">
              <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-3">
                Bibliography
              </p>
              <h2 className="font-serif text-[2rem] font-medium text-[#171714] mb-6">
                Publications
              </h2>
              <div className="flex flex-col gap-4 max-w-4xl">
                {papers.map((pub) => (
                  <a
                    key={pub.doi}
                    href={pub.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-6 bg-[#FAF7F0] border border-[#DDD6C8] border-l-[3px] border-l-[#00665F] hover:border-[#00665F] rounded-r-[6px] block transition-colors no-underline"
                  >
                    <div className="flex flex-wrap items-baseline gap-x-3 mb-2">
                      <span className="font-serif italic text-[1.05rem] text-[#171714]">
                        {pub.venue}
                      </span>
                      <span className="font-mono text-[0.74rem] text-[#6E6B62]">
                        {pub.year}
                      </span>
                    </div>
                    <h3 className="font-sans text-[1rem] font-semibold text-[#171714] leading-snug mb-2">
                      {pub.title}
                    </h3>
                    <p className="text-[0.82rem] text-[#6E6B62] mb-3">{pub.authors}</p>
                    <span className="font-mono text-[0.76rem] font-medium text-[#00665F] inline-flex items-center gap-1">
                      doi:{pub.doi}
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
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
