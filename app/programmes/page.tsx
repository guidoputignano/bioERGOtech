import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { PROGRAMMES, STAGE_STYLE } from "@/lib/programmes";
import { JsonLd, breadcrumbs } from "@/components/json-ld";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Research programmes",
  description:
    "Every research programme the bioERGOtech Foundation is running, at the stage it has actually reached, with what each one does not do and what has not been established stated on its own page.",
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
    <div className="bg-[#F3EEE3] text-[#171714] min-h-screen">
      <JsonLd data={breadcrumbs([{ name: "Research programmes", path: "/programmes" }])} />
      <Navbar />
      <main>
        <header className="pt-32 pb-14 border-b border-[#DDD6C8]">
          <div className="max-w-[1240px] mx-auto px-6">
            <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-4">
              Research Ledger · {PROGRAMMES.length} Documented Studies
            </p>
            <h1 className="font-serif text-[2.4rem] sm:text-[3.4rem] font-medium text-[#171714] leading-[1.08] tracking-tight mb-5">
              Research programmes
            </h1>
            <p className="text-[1.06rem] text-[#525049] max-w-3xl leading-relaxed mb-4">
              Each programme starts from a problem somebody already had. Each page states
              what exists, what it does not do, and what has not been established, because
              a reader cannot tell those apart from the outside.
            </p>
            <p className="text-[0.95rem] text-[#6E6B62] max-w-3xl leading-relaxed m-0">
              The stage label is the actual one. One programme is published, one is
              waiting on regional approval and is not in use in care, and one has nothing
              built yet. Looking for our free student training tracks? Visit the{" "}
              <Link href="/courses/agentic-ai" className="text-[#00665F] font-semibold underline underline-offset-2">
                Agentic AI Course
              </Link>{" "}
              or{" "}
              <Link href="/eventi/vivere-piu-a-lungo/licei" className="text-[#00665F] font-semibold underline underline-offset-2">
                School Programme
              </Link>
              .
            </p>
          </div>
        </header>

        <section className="py-16 bg-[#FAF7F0] border-b border-[#DDD6C8]">
          <div className="max-w-[1240px] mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {PROGRAMMES.map((p) => {
                const badge = STAGE_STYLE[p.stage];
                return (
                  <Link
                    key={p.slug}
                    href={`/programmes/${p.slug}`}
                    className="p-7 bg-white border border-[#DDD6C8] hover:border-[#00665F] rounded-[6px] flex flex-col transition-colors no-underline"
                  >
                    <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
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
                    <p className="text-[0.94rem] text-[#525049] leading-relaxed flex-1 mb-5">
                      {p.summary}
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

        <section className="py-20 bg-white">
          <div className="max-w-[820px] mx-auto px-6">
            <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-3">
              Collaborations
            </p>
            <h2 className="font-serif text-[2rem] sm:text-[2.4rem] font-medium text-[#171714] mb-4">
              Bringing us a problem
            </h2>
            <p className="text-[1.02rem] text-[#525049] leading-relaxed mb-7">
              Every programme above began with somebody who owned the problem and could
              not solve it. If that is you, the useful first message is the question
              itself rather than a proposal.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/contact" className="btn-primary">
                <span>Start a conversation</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link href="/agents" className="btn-outline">
                See the software we have built
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
