import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { areaById, areasWithPages } from "@/lib/areas";
import { teamForArea } from "@/lib/team";
import { personBySlug } from "@/app/people/people";
import { publicationsFor } from "@/lib/publications";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd, breadcrumbs } from "@/components/json-ld";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";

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

  const { lead, focus, methods, methodsNote, piSlug, figure, methodsFigure } =
    area.page;
  const pi = personBySlug(piSlug);
  const team = teamForArea(area.id).filter((m) => m.name !== pi?.name);
  const papers = pi ? publicationsFor(pi.slug) : [];

  return (
    <div className="bg-[#F3EEE3] text-[#171714] min-h-screen">
      <JsonLd
        data={breadcrumbs([
          { name: "Areas we work in", path: "/build-with-us" },
          { name: area.label, path: `/areas/${area.id}` },
        ])}
      />
      <Navbar />
      <main>
        <header className="pt-32 pb-12 border-b border-[#DDD6C8]">
          <div className="max-w-[1240px] mx-auto px-6">
            <Link
              href="/build-with-us#ventures"
              className="inline-flex items-center gap-1.5 text-[0.86rem] font-semibold text-[#00665F] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Areas we work in</span>
            </Link>
            <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mt-6 mb-3">
              Research Area
            </p>
            <h1 className="font-serif text-[2.4rem] sm:text-[3.4rem] font-medium text-[#171714] leading-[1.08] tracking-tight mb-5">
              {area.label}
            </h1>
            <p className="text-[1.08rem] text-[#525049] max-w-3xl leading-relaxed m-0">
              {lead}
            </p>
          </div>
        </header>

        {figure && (
          <section className="py-12 bg-white border-b border-[#DDD6C8]">
            <div className="max-w-[1240px] mx-auto px-6">
              <figure className="max-w-5xl m-0">
                <div className="overflow-hidden rounded-[6px] border border-[#DDD6C8]">
                  <Image
                    src={figure.src}
                    alt={figure.alt}
                    width={figure.width}
                    height={figure.height}
                    sizes="(max-width: 1024px) 100vw, 1000px"
                    className="w-full h-auto"
                    priority
                  />
                </div>
                <figcaption className="mt-4 text-[0.9rem] text-[#525049] leading-relaxed">
                  {figure.caption}{" "}
                  <a
                    href={figure.creditHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[0.8rem] font-medium text-[#00665F] inline-flex items-center gap-0.5 hover:underline whitespace-nowrap"
                  >
                    {figure.credit}
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </figcaption>
              </figure>
            </div>
          </section>
        )}

        <section className="py-16 bg-[#FAF7F0] border-b border-[#DDD6C8]">
          <div className="max-w-[1240px] mx-auto px-6">
            <h2 className="font-serif text-[2rem] font-medium text-[#171714] mb-6">
              What we work on
            </h2>
            <div className="max-w-3xl flex flex-col gap-5">
              {focus.map((para) => (
                <p key={para.slice(0, 24)} className="text-[1.02rem] text-[#525049] leading-relaxed m-0">
                  {para}
                </p>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 bg-white border-b border-[#DDD6C8]">
          <div className="max-w-[1240px] mx-auto px-6">
            <h2 className="font-serif text-[2rem] font-medium text-[#171714] mb-4">
              Methods
            </h2>
            <p className="text-[1rem] text-[#525049] max-w-3xl mb-10 leading-relaxed">
              {methodsNote}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-12">
              {methods.map((m) => (
                <div key={m.name} className="p-6 bg-[#FAF7F0] border border-[#DDD6C8] rounded-[6px]">
                  <h3 className="font-serif text-[1.25rem] font-medium text-[#171714] mb-2">
                    {m.name}
                  </h3>
                  <p className="text-[0.9rem] text-[#525049] leading-relaxed m-0">
                    {m.useFor}
                  </p>
                </div>
              ))}
            </div>
            {methodsFigure && (
              <figure className="max-w-4xl m-0">
                <div className="overflow-hidden rounded-[6px] border border-[#DDD6C8]">
                  <Image
                    src={methodsFigure.src}
                    alt={methodsFigure.alt}
                    width={methodsFigure.width}
                    height={methodsFigure.height}
                    sizes="(max-width: 1024px) 100vw, 850px"
                    className="w-full h-auto"
                  />
                </div>
                <figcaption className="mt-4 text-[0.9rem] text-[#525049] leading-relaxed">
                  {methodsFigure.caption}{" "}
                  <a
                    href={methodsFigure.creditHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[0.8rem] font-medium text-[#00665F] inline-flex items-center gap-0.5 hover:underline whitespace-nowrap"
                  >
                    {methodsFigure.credit}
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </figcaption>
              </figure>
            )}
          </div>
        </section>

        {pi && (
          <section className="py-16 bg-[#FAF7F0] border-b border-[#DDD6C8]">
            <div className="max-w-[1240px] mx-auto px-6">
              <h2 className="font-serif text-[2rem] font-medium text-[#171714] mb-6">
                Principal investigator
              </h2>
              <Link
                href={`/people/${pi.slug}`}
                className="p-7 bg-white border border-[#DDD6C8] hover:border-[#00665F] rounded-[6px] block max-w-3xl transition-colors no-underline"
              >
                <div className="flex flex-col sm:flex-row items-start gap-6">
                  <Image
                    src={pi.photo}
                    alt={`${pi.name}, ${pi.role}`}
                    width={112}
                    height={112}
                    sizes="96px"
                    className="w-24 h-24 rounded-[6px] border border-[#DDD6C8] object-cover shrink-0"
                  />
                  <div>
                    <h3 className="font-serif text-[1.45rem] font-medium text-[#171714] mb-1">
                      {pi.name}
                    </h3>
                    <p className="font-mono text-[0.72rem] uppercase tracking-[0.06em] text-[#00665F] mb-3">
                      {pi.role}
                    </p>
                    <p className="text-[0.92rem] text-[#525049] mb-4 leading-relaxed">
                      {pi.summary}
                    </p>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[0.86rem] text-[#00665F]">
                      <span>
                        {papers.length} {papers.length === 1 ? "publication" : "publications"}, and research focus
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Link>
            </div>
          </section>
        )}

        {team.length > 0 && (
          <section className="py-16 bg-white border-b border-[#DDD6C8]">
            <div className="max-w-[1240px] mx-auto px-6">
              <h2 className="font-serif text-[2rem] font-medium text-[#171714] mb-6">
                People in this area
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {team.map((m) => {
                  const body = (
                    <>
                      <div className="flex items-center gap-4 mb-4">
                        <Image
                          src={m.img}
                          alt={`${m.name}, ${m.role}`}
                          width={72}
                          height={72}
                          sizes="64px"
                          className="w-16 h-16 rounded-[4px] border border-[#DDD6C8] object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <h3 className="font-serif text-[1.2rem] font-medium text-[#171714] m-0">
                            {m.name}
                          </h3>
                          <p className="font-mono text-[0.7rem] uppercase tracking-[0.05em] text-[#00665F] mt-1 mb-0">
                            {m.role}
                          </p>
                        </div>
                      </div>
                      {m.group && (
                        <span className="inline-block font-mono text-[0.68rem] uppercase tracking-[0.06em] px-2 py-0.5 rounded-[3px] bg-[#FAF7F0] border border-[#DDD6C8] text-[#6E6B62] mb-3">
                          {m.group}
                        </span>
                      )}
                      <p className="text-[0.88rem] text-[#525049] leading-relaxed m-0">
                        {m.desc}
                      </p>
                      {m.href && (
                        <span className="inline-flex items-center gap-1 font-semibold text-[0.82rem] text-[#00665F] mt-4">
                          Research and publications
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                      )}
                    </>
                  );
                  return m.href ? (
                    <Link
                      key={m.name}
                      href={m.href}
                      className="p-6 bg-[#FAF7F0] border border-[#DDD6C8] hover:border-[#00665F] rounded-[6px] block transition-colors no-underline"
                    >
                      {body}
                    </Link>
                  ) : (
                    <div
                      key={m.name}
                      className="p-6 bg-[#FAF7F0] border border-[#DDD6C8] rounded-[6px]"
                    >
                      {body}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        <section className="py-16 bg-[#E3F1EF]">
          <div className="max-w-[820px] mx-auto px-6 text-center">
            <h2 className="font-serif text-[2rem] font-medium text-[#171714] mb-4">
              Working on something close to this?
            </h2>
            <p className="text-[1rem] text-[#383630] mb-7 leading-relaxed">
              We are looking for collaborators, not customers. If one of the questions
              above is one you are already working on, write to us.
            </p>
            <Link href="/contact" className="btn-primary">
              <span>Start a conversation</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export const dynamicParams = false;
