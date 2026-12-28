import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { PEOPLE } from "./people";
import { publicationsFor } from "@/lib/publications";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "People: principal investigators at the bioERGOtech Foundation",
  description:
    "The people who lead research at the bioERGOtech Foundation, what each works on, and what they have published.",
  alternates: { canonical: "/people" },
};

export default function PeoplePage() {
  return (
    <div className="bg-[#F3EEE3] text-[#171714] min-h-screen">
      <Navbar />
      <main>
        <section className="pt-32 pb-20">
          <div className="max-w-[1240px] mx-auto px-6">
            <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-4">
              Research Directory
            </p>
            <h1 className="font-serif text-[2.4rem] sm:text-[3.4rem] font-medium text-[#171714] leading-[1.08] tracking-tight mb-5">
              Principal investigators
            </h1>
            <p className="text-[1.05rem] text-[#525049] max-w-3xl mb-12 leading-relaxed">
              Principal investigators, with what each works on and what they have
              published. The Foundation&apos;s board, advisors, and wider team are on the{" "}
              <Link
                href="/about-us#team"
                className="font-semibold text-[#00665F] underline underline-offset-2"
              >
                About page
              </Link>
              .
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {PEOPLE.map((p) => {
                const count = publicationsFor(p.slug).length;
                return (
                  <Link
                    key={p.slug}
                    href={`/people/${p.slug}`}
                    className="p-7 bg-white border border-[#DDD6C8] hover:border-[#00665F] rounded-[6px] flex flex-col transition-colors no-underline"
                  >
                    <Image
                      src={p.photo}
                      alt={`${p.name}, ${p.role}`}
                      width={112}
                      height={112}
                      sizes="96px"
                      className="w-24 h-24 rounded-[6px] border border-[#DDD6C8] object-cover mb-5"
                    />
                    <h2 className="font-serif text-[1.4rem] font-medium text-[#171714] mb-1">
                      {p.name}
                    </h2>
                    <p className="font-mono text-[0.72rem] uppercase tracking-[0.06em] text-[#00665F] mb-3">
                      {p.role}
                    </p>
                    <p className="text-[0.9rem] text-[#525049] leading-relaxed flex-1 mb-5">
                      {p.summary}
                    </p>
                    <div className="flex items-center justify-between pt-4 border-t border-[#E6E0D3]">
                      <span className="font-mono text-[0.74rem] text-[#6E6B62]">
                        {count} {count === 1 ? "publication" : "publications"}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[0.84rem] font-semibold text-[#00665F]">
                        Profile <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </div>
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
