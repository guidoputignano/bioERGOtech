import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Check } from "lucide-react";

export const metadata: Metadata = {
  title: { absolute: "Partner With Us | Life-Sciences Collaboration and Education" },
  description:
    "Partner with Fondazione bioERGOtech ETS. Schools, universities, hospitals, companies, and institutions collaborate with us on free student training, defined research questions, and public events.",
  alternates: { canonical: "/partner-with-us" },
};

export default function PartnerWithUs() {
  return (
    <div className="bg-[#F3EEE3] text-[#171714] min-h-screen">
      <Navbar />

      <main>
        {/* Hero */}
        <header className="pt-32 pb-16 border-b border-[#DDD6C8]">
          <div className="max-w-[1240px] mx-auto px-6">
            <div className="max-w-3xl">
              <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-4">
                Institutional Partnerships
              </p>
              <h1 className="font-serif text-[2.4rem] sm:text-[3.5rem] font-medium leading-[1.08] tracking-tight text-[#171714] mb-6">
                Work with us on student training and real life-sciences questions.
              </h1>
              <p className="text-[1.08rem] text-[#525049] leading-relaxed mb-8">
                Schools, universities, hospitals, companies, and public institutions
                partner with Fondazione bioERGOtech ETS to mentor students, evaluate
                projects, collaborate on research studies, and support free science
                education.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/join-us" className="btn-primary">
                  <span>Apply for membership</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link href="/contact" className="btn-outline">
                  Start a conversation
                </Link>
              </div>
            </div>
          </div>
        </header>

        {/* How partnerships work */}
        <section className="py-20 bg-white border-b border-[#DDD6C8]" id="tiers">
          <div className="max-w-[1240px] mx-auto px-6">
            <div className="max-w-3xl mb-12">
              <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-3">
                Collaboration Structure
              </p>
              <h2 className="font-serif text-[2rem] sm:text-[2.6rem] font-medium text-[#171714] leading-[1.12] mb-4">
                Three ways collaborations take shape
              </h2>
              <p className="text-[1rem] text-[#525049] leading-relaxed m-0">
                These are working formats rather than paid tiers. Which one fits depends
                on the educational or scientific question you bring, not on the size of
                your organisation.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  code: "01",
                  shape: "Stay in touch",
                  desc: "Follow our educational programmes, public events, and research publications. Useful when you want to see how we work before deciding whether to start a joint initiative.",
                  needs: "No formal agreement, and nothing owed on either side.",
                },
                {
                  code: "02",
                  shape: "Work on one problem",
                  desc: "A defined piece of work with a stated question, clear scope, timeline, and named leads on both sides, whether mentoring a student cohort or testing a research hypothesis.",
                  needs: "A written agreement covering responsibilities, authorship, and IP before work starts.",
                },
                {
                  code: "03",
                  shape: "Work across programmes",
                  desc: "A standing partnership spanning multiple educational tracks or research studies, often paired with joint grant applications and shared programme governance.",
                  needs: "A formal partnership agreement and a shared cadence for reviewing priorities.",
                },
              ].map((t) => (
                <div
                  key={t.shape}
                  className="p-7 bg-[#FAF7F0] border border-[#DDD6C8] border-t-[3px] border-t-[#00665F] rounded-[6px] flex flex-col"
                >
                  <span className="font-mono text-[0.72rem] text-[#A33A20] mb-2">
                    {t.code}
                  </span>
                  <h3 className="font-serif text-[1.45rem] font-medium text-[#171714] mb-3">
                    {t.shape}
                  </h3>
                  <p className="text-[0.92rem] text-[#525049] leading-relaxed flex-1 mb-5">
                    {t.desc}
                  </p>
                  <p className="text-[0.84rem] text-[#171714] pt-4 border-t border-[#DDD6C8] m-0">
                    <strong>What it requires:</strong> {t.needs}
                  </p>
                </div>
              ))}
            </div>

            <p className="text-[0.95rem] text-[#525049] mt-8">
              Not sure which format fits best? That is the right starting point for an
              initial conversation.{" "}
              <Link href="/contact" className="text-[#00665F] font-semibold underline underline-offset-2">
                Write to us
              </Link>
              .
            </p>
          </div>
        </section>

        {/* Who we partner with */}
        <section className="py-20 bg-[#FAF7F0] border-b border-[#DDD6C8]" id="types">
          <div className="max-w-[1240px] mx-auto px-6">
            <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-3">
              Ecosystem
            </p>
            <h2 className="font-serif text-[2rem] sm:text-[2.6rem] font-medium text-[#171714] leading-[1.12] mb-10">
              Organisations we work with
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                {
                  title: "Schools and Universities",
                  desc: "Upper-secondary institutes and university faculties co-delivering student projects, seminars, and mentored research pathways.",
                },
                {
                  title: "Hospitals and Clinical Groups",
                  desc: "Clinicians and health authorities defining grounded research questions, guiding students, and evaluating evidence workflows.",
                },
                {
                  title: "Biotech and Industrial Companies",
                  desc: "Life-sciences, imaging, and engineering companies contributing mentors, domain challenges, and institutional support.",
                },
                {
                  title: "Research Centres",
                  desc: "Academic groups collaborating on cohort studies, small-cohort statistics, and computational biology publications.",
                },
                {
                  title: "Public Institutions",
                  desc: "Municipal, regional, and national bodies supporting science education and public dialogue in Southern Italy and Europe.",
                },
                {
                  title: "Foundations and Donors",
                  desc: "Philanthropic partners helping keep our online course, school programmes, and public events completely free for students.",
                },
              ].map((p) => (
                <div key={p.title} className="p-6 bg-white border border-[#DDD6C8] rounded-[6px]">
                  <h3 className="font-serif text-[1.28rem] font-medium text-[#171714] mb-2">
                    {p.title}
                  </h3>
                  <p className="text-[0.9rem] text-[#525049] leading-relaxed m-0">
                    {p.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* What we bring */}
        <section className="py-20 bg-white border-b border-[#DDD6C8]" id="what-we-bring">
          <div className="max-w-[1240px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6">
                <figure className="m-0">
                  <div className="overflow-hidden rounded-[6px] border border-[#DDD6C8]">
                    <Image
                      src="/assets/images/Partner-With-Us/Partner.webp"
                      alt="Healthcare and research collaboration with Fondazione bioERGOtech"
                      width={6240}
                      height={4160}
                      sizes="(max-width: 1024px) 100vw, 560px"
                      className="w-full h-auto"
                    />
                  </div>
                  <figcaption className="mt-3 font-mono text-[0.72rem] text-[#6E6B62]">
                    FIG. 01 · Collaborative planning between institutional and scientific partners.
                  </figcaption>
                </figure>
              </div>
              <div className="lg:col-span-6">
                <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-3">
                  Contribution
                </p>
                <h2 className="font-serif text-[2rem] sm:text-[2.5rem] font-medium text-[#171714] leading-[1.12] mb-6">
                  What we bring to a partnership
                </h2>
                <ul className="space-y-4 list-none p-0 m-0">
                  {[
                    {
                      title: "Structured educational delivery",
                      desc: "Tested curricula, mentor guidelines, student portals, and evaluation workflows already operating across schools and online cohorts.",
                    },
                    {
                      title: "Transparent research practice",
                      desc: "Peer-reviewed collaborators and research programmes documented with clear scope limits and regulatory discipline.",
                    },
                    {
                      title: "Cross-sector reach",
                      desc: "Active links across Italian and European universities, clinical specialists, local industry, and public institutions.",
                    },
                    {
                      title: "Non-profit governance",
                      desc: "Established as a Third Sector participation foundation (ETS) with clear legal oversight and public accountability.",
                    },
                  ].map((b) => (
                    <li key={b.title} className="flex items-start gap-3 text-[0.95rem] text-[#525049] leading-relaxed">
                      <Check className="w-4 h-4 text-[#00665F] shrink-0 mt-1" aria-hidden="true" />
                      <span>
                        <strong className="text-[#171714]">{b.title}:</strong> {b.desc}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Process */}
        <section className="py-20 bg-[#FAF7F0] border-b border-[#DDD6C8]" id="process">
          <div className="max-w-[1240px] mx-auto px-6">
            <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-3">
              Workflow
            </p>
            <h2 className="font-serif text-[2rem] sm:text-[2.5rem] font-medium text-[#171714] leading-[1.12] mb-10">
              How we start
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { num: "01", title: "Connect", desc: "Share the educational programme, research question, or institutional goal you have in mind." },
                { num: "02", title: "Scope", desc: "Identify which working format fits and name the people who will lead on both sides." },
                { num: "03", title: "Agree", desc: "Document scope, timelines, authorship, and compliance requirements in plain terms." },
                { num: "04", title: "Deliver", desc: "Run the programme or study together with regular check-ins and honest reporting." },
              ].map((step) => (
                <div key={step.num} className="p-6 bg-white border border-[#DDD6C8] rounded-[6px]">
                  <span className="font-mono text-[0.78rem] text-[#00665F] block mb-2">
                    {step.num}
                  </span>
                  <h3 className="font-serif text-[1.3rem] font-medium text-[#171714] mb-2">
                    {step.title}
                  </h3>
                  <p className="text-[0.88rem] text-[#525049] leading-relaxed m-0">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 bg-white">
          <div className="max-w-[820px] mx-auto px-6 text-center">
            <h2 className="font-serif text-[2rem] sm:text-[2.5rem] font-medium text-[#171714] mb-4">
              Ready to discuss a collaboration?
            </h2>
            <p className="text-[1rem] text-[#525049] leading-relaxed mb-8">
              Submit a membership application through our Join Us form or write directly
              to our partnerships desk.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/join-us" className="btn-primary">
                <span>Apply via Join Us</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <a href="mailto:partners@bioergotech.org" className="btn-outline">
                partners@bioergotech.org
              </a>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
