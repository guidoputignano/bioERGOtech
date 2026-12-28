import { Navbar } from "@/components/navbar";
import { AREAS } from "@/lib/areas";
import { SiteFooter } from "@/components/site-footer";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Check } from "lucide-react";

export const metadata: Metadata = {
  title: { absolute: "Build With Us | Ecosystem Support for Life-Sciences Teams" },
  description:
    "Support for early-stage life-sciences researchers and teams from Fondazione bioERGOtech ETS: clinical feedback, grant navigation, mentorship, and ecosystem connections from Southern Italy.",
  alternates: { canonical: "/build-with-us" },
};

export default function BuildWithUs() {
  return (
    <div className="bg-[#F3EEE3] text-[#171714] min-h-screen">
      <Navbar />

      <main>
        {/* Hero */}
        <header className="pt-32 pb-16 border-b border-[#DDD6C8]">
          <div className="max-w-[1240px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6">
                <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-4">
                  Ecosystem &amp; Venture Support
                </p>
                <h1 className="font-serif text-[2.4rem] sm:text-[3.4rem] font-medium leading-[1.08] tracking-tight text-[#171714] mb-6">
                  Move from a scientific question to a validated project,{" "}
                  <em className="italic text-[#00665F]">with people who know the field</em>.
                </h1>
                <p className="text-[1.05rem] text-[#525049] leading-relaxed mb-4">
                  Alongside our free student programmes, Fondazione bioERGOtech ETS
                  supports researchers and early teams exploring applied life-sciences
                  projects through clinical feedback, grant navigation, and ecosystem
                  introductions.
                </p>
                <p className="text-[0.95rem] text-[#6E6B62] italic mb-8">
                  Early-stage questions are welcome. Tell us what problem you are working
                  on and what remains unproven.
                </p>
                <div className="flex flex-wrap gap-3">
                  <a href="mailto:build@bioergotech.org" className="btn-primary">
                    <span>Write to build@bioergotech.org</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <Link href="/navigator" className="btn-outline">
                    Grant &amp; Funding Navigator
                  </Link>
                </div>
              </div>
              <div className="lg:col-span-6">
                <figure className="m-0">
                  <div className="overflow-hidden rounded-[6px] border border-[#DDD6C8]">
                    <Image
                      src="/assets/images/Build-with-us/Build_with_us.webp"
                      alt="Life-sciences researchers and builders collaborating with bioERGOtech"
                      width={6240}
                      height={4160}
                      priority
                      sizes="(max-width: 1024px) 100vw, 560px"
                      className="w-full h-auto object-cover"
                    />
                  </div>
                  <figcaption className="mt-3 font-mono text-[0.72rem] text-[#6E6B62]">
                    FIG. 01 · Ecosystem support connecting scientists, clinicians, and founders.
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        </header>

        {/* Staged Support */}
        <section className="py-20 bg-white border-b border-[#DDD6C8]" id="programs">
          <div className="max-w-[1240px] mx-auto px-6">
            <div className="max-w-3xl mb-12">
              <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-3">
                Stages of Collaboration
              </p>
              <h2 className="font-serif text-[2rem] sm:text-[2.6rem] font-medium text-[#171714] leading-[1.12] mb-4">
                Enter at the stage that matches your work
              </h2>
              <p className="text-[1rem] text-[#525049] leading-relaxed m-0">
                Support is structured around realistic milestones rather than fixed cohorts.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  num: "01",
                  title: "Validate",
                  duration: "3 to 6 months",
                  desc: "Test whether a research finding addresses a real clinical or operational need before committing to company formation.",
                  items: [
                    "Clinical need review with healthcare advisors",
                    "Technical and regulatory boundary check",
                    "Grant and regional funding mapping",
                    "Feedback from domain researchers and mentors",
                  ],
                  note: "For researchers exploring translation and teams at concept stage.",
                },
                {
                  num: "02",
                  title: "Build",
                  duration: "6 to 12 months",
                  desc: "Develop a working prototype with mentoring, regulatory awareness, and targeted introductions to partners.",
                  items: [
                    "Connections to partner facilities and mentors",
                    "Biotech and computational architecture feedback",
                    "Early regulatory and compliance orientation",
                    "Introductions to regional and European investors",
                  ],
                  note: "For validated teams, academic spin-offs, and BioShot alumni.",
                },
                {
                  num: "03",
                  title: "Connect & Scale",
                  duration: "12+ months",
                  desc: "Expand collaborations with hospitals, industry partners, and international research networks.",
                  items: [
                    "Hospital and pharmaceutical introductions",
                    "Joint European and national grant bids",
                    "Cross-border visibility across Italy and Europe",
                    "Pilot design with institutional partners",
                  ],
                  note: "For active ventures preparing clinical or industrial partnerships.",
                },
              ].map((stage) => (
                <div
                  key={stage.num}
                  className="p-7 bg-[#FAF7F0] border border-[#DDD6C8] border-t-[3px] border-t-[#00665F] rounded-[6px] flex flex-col"
                >
                  <div className="flex items-baseline justify-between mb-3">
                    <span className="font-mono text-[0.74rem] text-[#A33A20]">
                      STAGE {stage.num}
                    </span>
                    <span className="font-mono text-[0.72rem] text-[#00665F]">
                      {stage.duration}
                    </span>
                  </div>
                  <h3 className="font-serif text-[1.5rem] font-medium text-[#171714] mb-3">
                    {stage.title}
                  </h3>
                  <p className="text-[0.9rem] text-[#525049] leading-relaxed mb-5">
                    {stage.desc}
                  </p>
                  <ul className="space-y-2.5 list-none p-0 m-0 flex-1 mb-5">
                    {stage.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-[0.88rem] text-[#171714]">
                        <Check className="w-4 h-4 text-[#00665F] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-[0.82rem] text-[#6E6B62] italic pt-4 border-t border-[#DDD6C8] m-0">
                    {stage.note}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Ecosystem & BioShot Alumni */}
        <section className="py-20 bg-[#FAF7F0] border-b border-[#DDD6C8]" id="portfolio">
          <div className="max-w-[1240px] mx-auto px-6">
            <div className="max-w-3xl mb-10">
              <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-3">
                Ecosystem Companies
              </p>
              <h2 className="font-serif text-[2rem] sm:text-[2.5rem] font-medium text-[#171714] leading-[1.12] mb-3">
                Companies connected to our network
              </h2>
              <p className="text-[0.96rem] text-[#525049] leading-relaxed m-0">
                Three early-stage ventures across diagnostics, medical devices, and
                robotics that have collaborated with our team.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {
                  name: "OncoTarget",
                  type: "Diagnostics",
                  desc: "University of Zurich spin-off developing organoid-based cancer diagnostics.",
                },
                {
                  name: "CranioTech",
                  type: "Medical Devices",
                  desc: "Italian startup developing physiological pattern measurement technology.",
                },
                {
                  name: "Xperbot",
                  type: "Robotics & Physical AI",
                  desc: "European distributor and developer working on robotics and physical AI.",
                },
              ].map((c) => (
                <div key={c.name} className="p-6 bg-white border border-[#DDD6C8] rounded-[6px]">
                  <span className="font-mono text-[0.7rem] uppercase tracking-[0.06em] text-[#00665F] block mb-2">
                    {c.type}
                  </span>
                  <h3 className="font-serif text-[1.35rem] font-medium text-[#171714] mb-2">
                    {c.name}
                  </h3>
                  <p className="text-[0.9rem] text-[#525049] leading-relaxed m-0">
                    {c.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Areas we work in */}
        <section className="py-20 bg-white border-b border-[#DDD6C8]" id="ventures">
          <div className="max-w-[1240px] mx-auto px-6">
            <div className="max-w-3xl mb-10">
              <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-3">
                Scientific Domains
              </p>
              <h2 className="font-serif text-[2rem] sm:text-[2.5rem] font-medium text-[#171714] leading-[1.12] mb-3">
                Areas we work in
              </h2>
              <p className="text-[0.96rem] text-[#525049] leading-relaxed m-0">
                One of these domains has a full page documenting its research methods and
                people. The others are active directions not yet written up, so only the
                documented card opens.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {AREAS.map((a) => {
                const content = (
                  <>
                    <span
                      className={`font-mono text-[0.68rem] uppercase tracking-[0.06em] block mb-3 ${
                        a.page ? "text-[#00665F]" : "text-[#6E6B62]"
                      }`}
                    >
                      {a.page ? "Documented" : "In preparation"}
                    </span>
                    <p
                      className={`font-serif text-[1.15rem] font-medium mb-3 ${
                        a.page ? "text-[#171714]" : "text-[#6E6B62]"
                      }`}
                    >
                      {a.label}
                    </p>
                    <span
                      className={`text-[0.82rem] font-semibold inline-flex items-center gap-1 ${
                        a.page ? "text-[#00665F]" : "text-[#8C8980]"
                      }`}
                    >
                      {a.page ? (
                        <>
                          Read more <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </>
                      ) : (
                        "Not yet written up"
                      )}
                    </span>
                  </>
                );
                return a.page ? (
                  <Link
                    key={a.id}
                    href={`/areas/${a.id}`}
                    className="p-5 bg-[#FAF7F0] border border-[#00665F]/50 hover:border-[#00665F] rounded-[6px] block transition-colors"
                  >
                    {content}
                  </Link>
                ) : (
                  <div
                    key={a.id}
                    className="p-5 bg-[#FAF7F0]/50 border border-[#E6E0D3] rounded-[6px]"
                  >
                    {content}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 bg-[#FAF7F0]" id="apply">
          <div className="max-w-[820px] mx-auto px-6 text-center">
            <h2 className="font-serif text-[2rem] sm:text-[2.5rem] font-medium text-[#171714] mb-4">
              Tell us what you are working on
            </h2>
            <p className="text-[1rem] text-[#525049] leading-relaxed mb-8">
              Write to{" "}
              <a
                href="mailto:build@bioergotech.org"
                className="text-[#00665F] font-semibold underline underline-offset-2"
              >
                build@bioergotech.org
              </a>{" "}
              with your background, the problem you are addressing, and your current
              stage. We review every note personally.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <a href="mailto:build@bioergotech.org" className="btn-primary">
                Write to build@bioergotech.org
              </a>
              <Link href="/join-us" className="btn-outline">
                Join the ecosystem
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
