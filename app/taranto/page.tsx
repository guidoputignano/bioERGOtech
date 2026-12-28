import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, MapPin } from "lucide-react";

export const metadata: Metadata = {
  title: { absolute: "Taranto | bioERGOtech Foundation in Southern Italy" },
  description:
    "Fondazione bioERGOtech ETS is based in Taranto, Puglia. Our founding seat connects international life-sciences researchers with upper-secondary schools, universities, and local institutions.",
  alternates: { canonical: "/taranto" },
};

export default function Taranto() {
  return (
    <div className="bg-[#F3EEE3] text-[#171714] min-h-screen">
      <Navbar />

      <main>
        {/* Hero */}
        <header className="pt-32 pb-16 border-b border-[#DDD6C8]">
          <div className="max-w-[1240px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6">
                <p className="inline-flex items-center gap-1.5 font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-4">
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                  Taranto, Puglia · Operational Seat
                </p>
                <h1 className="font-serif text-[2.4rem] sm:text-[3.4rem] font-medium leading-[1.08] tracking-tight text-[#171714] mb-6">
                  Rooted in Taranto, connected across Europe.
                </h1>
                <p className="text-[1.05rem] text-[#525049] leading-relaxed mb-8">
                  Taranto is where Fondazione bioERGOtech ETS was established in April
                  2025. From our base in Puglia, we run free student training across the
                  province, host public scientific events, and collaborate with
                  researchers and institutions across Italy and Europe.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link href="/eventi/vivere-piu-a-lungo/licei" className="btn-primary">
                    <span>School programme (IT)</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <Link href="/contact" className="btn-outline">
                    Contact the team
                  </Link>
                </div>
              </div>
              <div className="lg:col-span-6">
                <figure className="m-0">
                  <div className="overflow-hidden rounded-[6px] border border-[#DDD6C8]">
                    <Image
                      src="/assets/images/Taranto/Main/first.webp"
                      alt="Taranto, Puglia, home of the bioERGOtech Foundation"
                      width={6164}
                      height={4109}
                      sizes="(max-width: 1024px) 100vw, 560px"
                      className="w-full h-auto"
                    />
                  </div>
                  <figcaption className="mt-3 font-mono text-[0.72rem] text-[#6E6B62]">
                    FIG. 01 · Taranto, operational seat of Fondazione bioERGOtech ETS.
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        </header>

        {/* Why Taranto */}
        <section className="py-20 bg-white border-b border-[#DDD6C8]">
          <div className="max-w-[1240px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6">
                <figure className="m-0">
                  <div className="overflow-hidden rounded-[6px] border border-[#DDD6C8]">
                    <Image
                      src="/assets/images/Taranto/Collaborative/IMG_2756.webp"
                      alt="Students attending Taranto Biotech Days"
                      width={6240}
                      height={4160}
                      sizes="(max-width: 1024px) 100vw, 560px"
                      className="w-full h-auto"
                    />
                  </div>
                  <figcaption className="mt-3 font-mono text-[0.72rem] text-[#6E6B62]">
                    FIG. 02 · School students participating in BioNext during Taranto Biotech Days 2024.
                  </figcaption>
                </figure>
              </div>
              <div className="lg:col-span-6">
                <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-3">
                  Local Context
                </p>
                <h2 className="font-serif text-[2rem] sm:text-[2.5rem] font-medium text-[#171714] leading-[1.12] mb-6">
                  Why we started here
                </h2>
                <p className="text-[1rem] text-[#525049] leading-relaxed mb-5">
                  Taranto carries decades of industrial history alongside urgent
                  environmental and public-health questions. Building a life-sciences
                  foundation here is a practical choice: scientific training and research
                  capacity matter most where young people rarely have direct access to
                  international labs and mentors.
                </p>
                <p className="text-[1rem] text-[#525049] leading-relaxed mb-5">
                  Our work in the city connects upper-secondary schools, local companies
                  such as Priver and Apulian clinical partners such as Predict Healthcare,
                  and researchers across Europe. Teams working on early life-sciences
                  ventures can explore{" "}
                  <Link href="/build-with-us" className="text-[#00665F] font-semibold underline underline-offset-2">
                    Build With Us
                  </Link>
                  , while institutions can{" "}
                  <Link href="/partner-with-us" className="text-[#00665F] font-semibold underline underline-offset-2">
                    partner with the Foundation
                  </Link>{" "}
                  or{" "}
                  <Link href="/join-us" className="text-[#00665F] font-semibold underline underline-offset-2">
                    apply for membership
                  </Link>
                  .
                </p>
                <p className="text-[1rem] text-[#525049] leading-relaxed m-0">
                  Two major public milestones have shaped our work in Taranto: the 2024{" "}
                  <strong className="text-[#171714]">Taranto Biotech Days</strong> (1,200+
                  participants, speakers from Stanford, ETH Zurich, and EPFL) and the
                  December 2026 event{" "}
                  <Link href="/eventi/vivere-piu-a-lungo" className="text-[#00665F] font-semibold underline underline-offset-2">
                    Vivere più a lungo
                  </Link>{" "}
                  at PalaMazzola and Teatro Fusco.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Key Figures */}
        <section className="py-16 bg-[#FAF7F0] border-b border-[#DDD6C8]">
          <div className="max-w-[1240px] mx-auto px-6">
            <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-6">
              Documented Milestones in Taranto
            </p>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { num: "1,200+", label: "Participants at Taranto Biotech Days 2024" },
                { num: "10", label: "Finalist school teams on stage in December 2026" },
                { num: "9", label: "Startups pitched at the inaugural BioShot" },
                { num: "2025", label: "Fondazione bioERGOtech ETS established in Taranto" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="p-6 bg-white border border-[#DDD6C8] rounded-[6px]"
                >
                  <span className="font-mono text-[2rem] font-medium text-[#00665F] block leading-none mb-2">
                    {stat.num}
                  </span>
                  <p className="text-[0.88rem] text-[#525049] m-0 leading-snug">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* What Runs From Taranto */}
        <section className="py-20 border-b border-[#DDD6C8]">
          <div className="max-w-[1240px] mx-auto px-6">
            <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-3">
              Active Footprint
            </p>
            <h2 className="font-serif text-[2rem] sm:text-[2.5rem] font-medium text-[#171714] leading-[1.12] mb-10">
              What happens in Taranto
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  code: "01",
                  title: "Provincial school programme",
                  desc: "Free mentored projects on health, environment, and AI for upper-secondary schools across Taranto and its province.",
                  href: "/eventi/vivere-piu-a-lungo/licei",
                  cta: "Explore the school programme",
                },
                {
                  code: "02",
                  title: "Public scientific events",
                  desc: "From Taranto Biotech Days 2024 to Vivere più a lungo in December 2026, bringing international researchers and local students into the same room.",
                  href: "/eventi/vivere-piu-a-lungo",
                  cta: "View the December 2026 archive",
                },
                {
                  code: "03",
                  title: "Ecosystem and funding guidance",
                  desc: "Connecting local organisations, researchers, and early teams with regional, national, and European grant instruments.",
                  href: "/navigator",
                  cta: "Open Grant Navigator",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="p-6 bg-white border border-[#DDD6C8] rounded-[6px] flex flex-col"
                >
                  <span className="font-mono text-[0.72rem] text-[#A33A20] mb-2">
                    {item.code}
                  </span>
                  <h3 className="font-serif text-[1.35rem] font-medium text-[#171714] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-[0.9rem] text-[#525049] leading-relaxed flex-1 mb-5">
                    {item.desc}
                  </p>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 text-[0.86rem] font-semibold text-[#00665F] hover:underline"
                  >
                    <span>{item.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 bg-white">
          <div className="max-w-[820px] mx-auto px-6 text-center">
            <h2 className="font-serif text-[2rem] sm:text-[2.5rem] font-medium text-[#171714] mb-4">
              Work with us in Taranto
            </h2>
            <p className="text-[1rem] text-[#525049] leading-relaxed mb-8">
              Whether you represent a school, a research group, a clinical unit, or a
              local company, write to us to discuss how we can collaborate.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <a href="mailto:info@bioergotech.org" className="btn-primary">
                Write to info@bioergotech.org
              </a>
              <Link href="/articles/launch-event" className="btn-outline">
                Read the Montecitorio launch recap
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
