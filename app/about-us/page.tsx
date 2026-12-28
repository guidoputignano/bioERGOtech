import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { PUBLICATIONS } from "@/lib/publications";
import { TEAM, ADVISORS } from "@/lib/team";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { COPIA_ABOUT } from "@/lib/home/copia";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";

export const metadata: Metadata = {
  title: { absolute: COPIA_ABOUT.metaTitle },
  description: COPIA_ABOUT.metaDescription,
  alternates: { canonical: "/about-us" },
};

const CORE_VALUES = [
  {
    code: "01",
    title: "Servant Ambition",
    desc: "We take on hard scientific and educational questions in service of patients and students, pairing ambition with humility.",
  },
  {
    code: "02",
    title: "Intelligent Agency",
    desc: "We act with autonomy and responsibility, teaching students to build tools carefully and verify what those tools claim.",
  },
  {
    code: "03",
    title: "Sustainable Impact",
    desc: "We favour programmes that remain scientifically grounded, publicly accountable, and durable over time.",
  },
  {
    code: "04",
    title: "Generous Excellence",
    desc: "We keep our educational programmes free and open while holding research and student work to rigorous standards.",
  },
  {
    code: "05",
    title: "Proximity to Practice",
    desc: "We connect students directly with clinicians, researchers, and engineers working on concrete problems.",
  },
  {
    code: "06",
    title: "Adaptive Resilience",
    desc: "When data, regulation, or experience shows a limit, we document it plainly and adjust our course.",
  },
];

export default function AboutUs() {
  return (
    <div className="bg-[#F3EEE3] text-[#171714] min-h-screen">
      <Navbar />

      <main>
        {/* Editorial Hero */}
        <header className="pt-32 pb-16 border-b border-[#DDD6C8]" id="home">
          <div className="max-w-[1240px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
              <div className="lg:col-span-8">
                <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-4">
                  Fondazione bioERGOtech ETS · Established 12 April 2025 · Taranto
                </p>
                <h1 className="font-serif text-[2.4rem] sm:text-[3.4rem] font-medium leading-[1.08] tracking-tight text-[#171714] mb-6">
                  {COPIA_ABOUT.heroTitle}
                </h1>
                <p className="text-[1.08rem] text-[#525049] leading-relaxed max-w-2xl m-0">
                  {COPIA_ABOUT.heroIntro}
                </p>
              </div>
              <div className="lg:col-span-4 lg:text-right">
                <p className="font-mono text-[0.75rem] uppercase tracking-[0.07em] text-[#00665F] mb-1">
                  Motto
                </p>
                <p className="font-serif italic text-[1.45rem] text-[#171714] m-0">
                  Biology, therefore technology.
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Published Record */}
        <section className="py-16 bg-[#FAF7F0] border-b border-[#DDD6C8]" id="record">
          <div className="max-w-[1240px] mx-auto px-6">
            <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
              <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] m-0">
                Peer-Reviewed Record · Verifiable DOIs
              </p>
              <span className="font-mono text-[0.72rem] text-[#6E6B62]">
                Taranto, operational · Zurich and Riyadh planned from 2027
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {PUBLICATIONS.map((pub) => (
                <a
                  key={pub.doi}
                  href={pub.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-6 bg-white border border-[#DDD6C8] hover:border-[#00665F] rounded-[6px] flex flex-col justify-between transition-colors"
                >
                  <div>
                    <span className="font-serif italic text-[1.15rem] text-[#171714] block mb-1">
                      {pub.venue}
                    </span>
                    <span className="font-mono text-[0.72rem] text-[#6E6B62] block mb-3">
                      {pub.year}
                    </span>
                    <p className="text-[0.9rem] text-[#525049] leading-snug mb-4">
                      {pub.title}
                    </p>
                  </div>
                  <span className="font-mono text-[0.74rem] text-[#00665F] inline-flex items-center gap-1">
                    doi:{pub.doi}
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Why We Exist */}
        <section className="py-20 border-b border-[#DDD6C8]" id="mission">
          <div className="max-w-[1240px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6">
                <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-3">
                  Purpose
                </p>
                <h2 className="font-serif text-[2.1rem] sm:text-[2.6rem] font-medium text-[#171714] leading-[1.12] mb-6">
                  Why the Foundation exists
                </h2>
                <p className="text-[1.02rem] text-[#525049] leading-relaxed mb-5">
                  Across the life sciences, strong research often stalls between academic
                  publications, clinical workflows, and regional talent pipelines.
                  Fondazione bioERGOtech ETS was created in Taranto to support researchers
                  and build durable connections across universities, clinicians, schools,
                  and industry.
                </p>
                <p className="text-[1.02rem] text-[#525049] leading-relaxed mb-5">
                  In our first years of operation, we saw where an independent non-profit
                  foundation adds the clearest immediate value: training the next
                  generation. Today our main active programmes are free educational tracks
                  where high-school and university students build and evaluate AI agents
                  around real questions in health, sport, and longevity.
                </p>
                <p className="text-[1.02rem] text-[#171714] font-medium leading-relaxed m-0">
                  Alongside education, we continue to publish collaborative research,
                  document our software artefacts honestly, and maintain open ecosystem
                  tools such as the Grant and Funding Navigator.
                </p>
              </div>
              <div className="lg:col-span-6">
                <figure className="m-0">
                  <div className="overflow-hidden rounded-[6px] border border-[#DDD6C8] bg-white">
                    <Image
                      src="/assets/images/About-us/1.png"
                      alt="Laboratory and computational biology research at bioERGOtech"
                      width={1920}
                      height={1080}
                      sizes="(max-width: 1024px) 100vw, 560px"
                      className="w-full h-auto"
                    />
                  </div>
                  <figcaption className="mt-3 font-mono text-[0.72rem] text-[#6E6B62]">
                    FIG. 01 · Bridging computational methods and life-sciences practice.
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        </section>

        {/* How We Work */}
        <section className="py-20 bg-white border-b border-[#DDD6C8]" id="how-we-work">
          <div className="max-w-[1240px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6 order-2 lg:order-1">
                <figure className="m-0">
                  <div className="overflow-hidden rounded-[6px] border border-[#DDD6C8]">
                    <Image
                      src="/assets/images/Join-us/Community.webp"
                      alt="Students and attendees gathered at the Taranto Biotech Days 2024"
                      width={6052}
                      height={4035}
                      sizes="(max-width: 1024px) 100vw, 560px"
                      className="w-full h-auto"
                    />
                  </div>
                  <figcaption className="mt-3 font-mono text-[0.72rem] text-[#6E6B62]">
                    FIG. 02 · Students at the Taranto Biotech Days 2024.
                  </figcaption>
                </figure>
              </div>
              <div className="lg:col-span-6 order-1 lg:order-2">
                <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-3">
                  Operating Model
                </p>
                <h2 className="font-serif text-[2.1rem] sm:text-[2.6rem] font-medium text-[#171714] leading-[1.12] mb-5">
                  How we work
                </h2>
                <p className="text-[1.04rem] text-[#171714] leading-relaxed pl-4 border-l-2 border-[#00665F] mb-7">
                  {COPIA_ABOUT.howWeWorkLead}
                </p>
                <ul className="space-y-4 list-none p-0 m-0">
                  {COPIA_ABOUT.howWeWorkBullets.map((b) => (
                    <li key={b.title} className="flex items-start gap-3 text-[0.96rem] text-[#525049] leading-relaxed">
                      <Check className="w-4 h-4 text-[#00665F] shrink-0 mt-1" aria-hidden="true" />
                      <span>
                        <strong className="text-[#171714]">{b.title}:</strong> {b.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Founder Note */}
        <section className="py-20 bg-[#FAF7F0] border-b border-[#DDD6C8]" id="founder">
          <div className="max-w-[920px] mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-3 flex md:justify-start justify-center">
                <Image
                  src="/assets/images/About-us/Guido-Putignano.webp"
                  width={160}
                  height={160}
                  className="w-36 h-36 rounded-[6px] border border-[#DDD6C8] object-cover"
                  alt="Guido Putignano"
                />
              </div>
              <div className="md:col-span-9">
                <blockquote className="font-serif italic text-[1.35rem] sm:text-[1.6rem] text-[#171714] leading-relaxed mb-5 m-0">
                  &ldquo;We established bioERGOtech to support researchers and connect
                  science with the people it serves. Training students to build and
                  question digital scientists is the most direct way to make sure the next
                  generation shapes these tools with rigour.&rdquo;
                </blockquote>
                <p className="text-[0.95rem] font-semibold text-[#171714] mb-0.5">
                  Guido Putignano
                </p>
                <p className="font-mono text-[0.74rem] uppercase tracking-[0.06em] text-[#00665F] m-0">
                  President and Founder, Fondazione bioERGOtech ETS
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Core Values */}
        <section className="py-20 border-b border-[#DDD6C8]" id="values">
          <div className="max-w-[1240px] mx-auto px-6">
            <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-3">
              Principles
            </p>
            <h2 className="font-serif text-[2.1rem] sm:text-[2.6rem] font-medium text-[#171714] leading-[1.12] mb-10">
              Six working principles
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {CORE_VALUES.map((v) => (
                <div
                  key={v.title}
                  className="p-6 bg-white border border-[#DDD6C8] rounded-[6px]"
                >
                  <span className="font-mono text-[0.72rem] text-[#A33A20] block mb-2">
                    {v.code}
                  </span>
                  <h3 className="font-serif text-[1.35rem] font-medium text-[#171714] mb-2">
                    {v.title}
                  </h3>
                  <p className="text-[0.9rem] text-[#525049] leading-relaxed m-0">
                    {v.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Who We Are */}
        <section className="py-20 bg-[#FAF7F0] border-b border-[#DDD6C8]" id="team">
          <div className="max-w-[1240px] mx-auto px-6">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-12">
              <div>
                <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-3">
                  Governance &amp; Team
                </p>
                <h2 className="font-serif text-[2.1rem] sm:text-[2.6rem] font-medium text-[#171714] leading-[1.12] m-0">
                  Who we are
                </h2>
              </div>
              <Link
                href="/people"
                className="inline-flex items-center gap-1.5 text-[0.88rem] font-semibold text-[#00665F] hover:underline"
              >
                Principal investigators and publications
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            {/* Leadership */}
            <div className="mb-16">
              <h3 className="font-mono text-[0.74rem] uppercase tracking-[0.08em] text-[#6E6B62] pb-3 border-b border-[#DDD6C8] mb-6">
                Leadership and Operations
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {TEAM.map((p) => (
                  <div
                    key={p.name}
                    className="p-6 bg-white border border-[#DDD6C8] rounded-[6px] flex flex-col"
                  >
                    <div className="flex items-center gap-4 mb-4">
                      <Image
                        src={p.img}
                        width={72}
                        height={72}
                        className="w-16 h-16 rounded-[4px] object-cover border border-[#DDD6C8] shrink-0"
                        alt={`${p.name}, ${p.role}`}
                      />
                      <div>
                        <h4 className="font-serif text-[1.2rem] font-medium text-[#171714] m-0 leading-tight">
                          {p.name}
                        </h4>
                        <p className="font-mono text-[0.72rem] uppercase tracking-[0.05em] text-[#00665F] mt-1 mb-0">
                          {p.role}
                        </p>
                      </div>
                    </div>
                    <p className="text-[0.88rem] text-[#525049] leading-relaxed flex-1 m-0">
                      {p.desc}
                    </p>
                    {p.href && (
                      <Link
                        href={p.href}
                        className="inline-flex items-center gap-1 text-[0.82rem] font-semibold text-[#00665F] mt-4 hover:underline"
                      >
                        Research and publications
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Advisory Board */}
            <div className="mb-16">
              <h3 className="font-mono text-[0.74rem] uppercase tracking-[0.08em] text-[#6E6B62] pb-3 border-b border-[#DDD6C8] mb-6">
                Advisory Board
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {ADVISORS.map((p) => (
                  <div
                    key={p.name}
                    className="p-6 bg-white border border-[#DDD6C8] rounded-[6px] flex flex-col"
                  >
                    <div className="flex items-center gap-3.5 mb-4">
                      <Image
                        src={p.img}
                        width={64}
                        height={64}
                        className="w-14 h-14 rounded-[4px] object-cover border border-[#DDD6C8] shrink-0"
                        alt={`${p.name}, ${p.role}`}
                      />
                      <div>
                        <h4 className="font-serif text-[1.12rem] font-medium text-[#171714] m-0 leading-tight">
                          {p.name}
                        </h4>
                        <p className="font-mono text-[0.7rem] uppercase tracking-[0.05em] text-[#00665F] mt-1 mb-0">
                          {p.role}
                        </p>
                      </div>
                    </div>
                    <p className="text-[0.86rem] text-[#525049] leading-relaxed flex-1 m-0">
                      {p.desc}
                    </p>
                    {p.href && (
                      <Link
                        href={p.href}
                        className="inline-flex items-center gap-1 text-[0.82rem] font-semibold text-[#00665F] mt-4 hover:underline"
                      >
                        Research and publications
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Partners, Supporters, Donors */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-[#DDD6C8]">
              {[
                {
                  title: "Our Partners",
                  desc: "Schools, universities, hospitals, and companies that mentor students, evaluate projects, and collaborate on research.",
                },
                {
                  title: "Our Supporters",
                  desc: "Advisory board members, visiting speakers, mentors, and institutional endorsers across Italy and Europe.",
                },
                {
                  title: "Our Donors",
                  desc: "Founding donors, institutional funders, and individual contributors keeping our student programmes free.",
                },
              ].map((item) => (
                <div key={item.title}>
                  <h3 className="font-serif text-[1.35rem] font-medium text-[#171714] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-[0.9rem] text-[#525049] leading-relaxed m-0">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 bg-white" id="get-involved">
          <div className="max-w-[820px] mx-auto px-6 text-center">
            <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-3">
              Next Steps
            </p>
            <h2 className="font-serif text-[2.1rem] sm:text-[2.6rem] font-medium text-[#171714] leading-[1.12] mb-4">
              Take part in our work
            </h2>
            <p className="text-[1.02rem] text-[#525049] leading-relaxed mb-8">
              Whether you are a student looking to build your first AI agent, a researcher
              with a question worth studying, or an institution supporting science
              education, we would be glad to hear from you.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/courses/agentic-ai" className="btn-primary">
                <span>Start the AI course</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link href="/programmes" className="btn-outline">
                Research programmes
              </Link>
              <Link href="/partner-with-us" className="btn-secondary">
                Partner with us
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
