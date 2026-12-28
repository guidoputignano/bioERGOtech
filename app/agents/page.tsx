import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { softwareProgrammes, STAGE_STYLE } from "@/lib/programmes";
import { JsonLd, breadcrumbs } from "@/components/json-ld";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight } from "lucide-react";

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
    <div className="bg-[#F3EEE3] text-[#171714] min-h-screen">
      <JsonLd
        data={breadcrumbs([
          { name: "Research programmes", path: "/programmes" },
          { name: "Software we have built", path: "/agents" },
        ])}
      />
      <Navbar />
      <main>
        <header className="pt-32 pb-14 border-b border-[#DDD6C8]">
          <div className="max-w-[1240px] mx-auto px-6">
            <Link
              href="/programmes"
              className="inline-flex items-center gap-1.5 text-[0.86rem] font-semibold text-[#00665F] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Research programmes</span>
            </Link>
            <h1 className="font-serif text-[2.4rem] sm:text-[3.4rem] font-medium text-[#171714] leading-[1.08] tracking-tight mt-6 mb-5">
              Software we have built
            </h1>
            <p className="text-[1.06rem] text-[#525049] max-w-3xl leading-relaxed mb-8">
              The {items.length} programmes whose artefact is software. Each one is a
              research artefact at the stage it has actually reached, and each links to
              the full case study behind it.
            </p>

            <div className="max-w-3xl p-5 bg-[#F9EAE5]/65 border border-[#A33A20]/25 border-l-[3px] border-l-[#A33A20] rounded-r-[4px]">
              <p className="text-[0.94rem] leading-relaxed text-[#383630] m-0">
                <strong className="text-[#A33A20]">None of this is a product.</strong>{" "}
                Nothing listed here is CE marked, none of it has been through a
                conformity assessment, and none of it is in use in patient care. Where
                a build turned out to sit inside EU MDR Annex VIII Rule 11, we say so
                on its page and we stopped there rather than deploying behind a
                disclaimer.
              </p>
            </div>
          </div>
        </header>

        <section className="py-16 bg-[#FAF7F0]">
          <div className="max-w-[1240px] mx-auto px-6">
            <div className="flex flex-col gap-5">
              {items.map((p) => {
                const badge = STAGE_STYLE[p.stage];
                return (
                  <Link
                    key={p.slug}
                    href={`/programmes/${p.slug}`}
                    className="p-7 bg-white border border-[#DDD6C8] hover:border-[#00665F] rounded-[6px] block transition-colors no-underline"
                  >
                    <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
                      <span className="font-mono text-[0.7rem] uppercase tracking-[0.06em] text-[#6E6B62]">
                        {p.field}
                      </span>
                      <span
                        className="font-mono text-[0.68rem] font-medium px-2.5 py-0.5 rounded-[3px] shrink-0"
                        style={{ background: badge.bg, color: badge.color }}
                      >
                        {p.stage}
                      </span>
                    </div>
                    <h2 className="font-serif text-[1.45rem] font-medium text-[#171714] mb-3 leading-snug">
                      {p.title}
                    </h2>
                    <p className="text-[0.95rem] text-[#525049] leading-relaxed mb-4">
                      {p.summary}
                    </p>

                    {p.regulatoryStatus && (
                      <p className="text-[0.88rem] leading-relaxed mt-4 pt-4 border-t border-[#E6E0D3] text-[#383630]">
                        <strong className="text-[#A33A20]">Status:</strong>{" "}
                        {p.regulatoryStatus}
                      </p>
                    )}

                    <p className="text-[0.88rem] text-[#525049] mt-3 mb-5">
                      <strong className="text-[#171714]">What it does not do:</strong>{" "}
                      {p.doesNotDo[0]}
                    </p>

                    <span className="inline-flex items-center gap-1.5 text-[0.86rem] font-semibold text-[#00665F]">
                      <span>Read the case study</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
