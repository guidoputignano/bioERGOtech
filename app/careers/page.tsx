import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Careers",
  description:
    "Work with Fondazione bioERGOtech ETS across life-sciences research, AI engineering, student education, and operations.",
  alternates: { canonical: "/careers" },
};

export default function Careers() {
  return (
    <div className="bg-[#F3EEE3] text-[#171714] min-h-screen">
      <Navbar />

      <main>
        {/* Hero */}
        <header className="pt-32 pb-16 border-b border-[#DDD6C8]">
          <div className="max-w-[1240px] mx-auto px-6">
            <div className="max-w-3xl">
              <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-4">
                Careers &amp; Fellowships
              </p>
              <h1 className="font-serif text-[2.4rem] sm:text-[3.5rem] font-medium leading-[1.08] tracking-tight text-[#171714] mb-6">
                Build work that serves students and researchers.
              </h1>
              <p className="text-[1.08rem] text-[#525049] leading-relaxed m-0">
                We care less about titles than about what you have built, studied,
                taught, or shipped, and why the problem matters to you.
              </p>
            </div>
          </div>
        </header>

        {/* Philosophy */}
        <section className="py-20 bg-white border-b border-[#DDD6C8]" id="philosophy">
          <div className="max-w-[1240px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6">
                <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-3">
                  How We Hire
                </p>
                <h2 className="font-serif text-[2rem] sm:text-[2.5rem] font-medium text-[#171714] leading-[1.12] mb-6">
                  Evidence of work over credentials
                </h2>
                <p className="text-[1rem] text-[#525049] leading-relaxed mb-5">
                  Fondazione bioERGOtech ETS is a small, multidisciplinary team working
                  across education, computational biology, clinical collaboration, and
                  ecosystem operations.
                </p>
                <p className="text-[1rem] text-[#525049] leading-relaxed mb-6">
                  Show us a paper you wrote, a tool you built, a course you ran, or a
                  project you carried from idea to completion, and tell us what you want
                  to take on next.
                </p>
                <blockquote className="font-serif italic text-[1.2rem] text-[#171714] pl-4 border-l-2 border-[#00665F] m-0">
                  &ldquo;We look for people who think with scientific discipline and take
                  responsibility for turning ideas into working programmes.&rdquo;
                </blockquote>
              </div>
              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-[6px] border border-[#DDD6C8]">
                  <Image
                    src="/assets/images/Careers/products.webp"
                    alt="Working with Fondazione bioERGOtech ETS"
                    width={6000}
                    height={4000}
                    sizes="(max-width: 1024px) 100vw, 560px"
                    className="w-full h-auto"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Areas of Interest */}
        <section className="py-20 bg-[#FAF7F0] border-b border-[#DDD6C8]" id="areas">
          <div className="max-w-[1240px] mx-auto px-6">
            <div className="max-w-3xl mb-10">
              <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-3">
                Profiles We Welcome
              </p>
              <h2 className="font-serif text-[2rem] sm:text-[2.5rem] font-medium text-[#171714] leading-[1.12] mb-3">
                Areas of interest
              </h2>
              <p className="text-[0.98rem] text-[#525049] leading-relaxed m-0">
                Even when a specific role is not listed, we welcome concise notes from
                contributors in four areas.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[
                {
                  code: "01",
                  title: "AI Engineers and Computational Biologists",
                  desc: "Build and evaluate research pipelines, agent workflows, and reproducible analytical tools alongside our investigators and students.",
                },
                {
                  code: "02",
                  title: "Life-Sciences Researchers and Educators",
                  desc: "Design curriculum modules, mentor high-school and university teams, and contribute to collaborative research studies.",
                },
                {
                  code: "03",
                  title: "Programme Leads and Project Managers",
                  desc: "Coordinate school partnerships, university tracks, mentor committees, and public scientific events with precision.",
                },
                {
                  code: "04",
                  title: "Partnerships, Grants, and Operations",
                  desc: "Manage institutional relationships, European and national funding proposals, and non-profit governance.",
                },
              ].map((a) => (
                <div key={a.title} className="p-6 bg-white border border-[#DDD6C8] rounded-[6px]">
                  <span className="font-mono text-[0.72rem] text-[#A33A20] block mb-2">
                    {a.code}
                  </span>
                  <h3 className="font-serif text-[1.35rem] font-medium text-[#171714] mb-2">
                    {a.title}
                  </h3>
                  <p className="text-[0.9rem] text-[#525049] leading-relaxed m-0">
                    {a.desc}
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
              Send a short note
            </h2>
            <p className="text-[1rem] text-[#525049] leading-relaxed mb-8">
              Email your CV and a few lines on what you have built and what you would like
              to work on next. We read every application.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <a href="mailto:careers@bioergotech.org" className="btn-primary">
                <span>careers@bioergotech.org</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <Link href="/about-us#team" className="btn-outline">
                Meet the team
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
