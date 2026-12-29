import Link from "next/link";
import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import r from "@/app/ribbon.module.css";

export const metadata: Metadata = {
  title: "Careers",
  description:
    "Work with Fondazione bioERGOtech ETS. We care about what you have built, what you want to work on next and why it matters.",
  alternates: { canonical: "/careers" },
};

const INTEREST_AREAS = [
  {
    title: "AI engineers and computational scientists",
    desc: "Build computational pipelines, literature synthesis tools and models grounded in clinical and scientific data.",
  },
  {
    title: "Life-sciences researchers",
    desc: "Scientists working in oncology, immunology, synthetic biology, cell engineering or epidemiology who want to mentor students and run open studies.",
  },
  {
    title: "Educators and programme leads",
    desc: "People who can run student programmes with schools, coordinate mentors and keep course material rigorous and accessible.",
  },
  {
    title: "Partnerships and operations",
    desc: "People who build durable relationships with hospitals, universities, schools and grant bodies across Europe.",
  },
] as const;

export default function Careers() {
  return (
    <div className={r.surface}>
      <Navbar />

      <main>
        <section className={r.hero}>
          <div className={r.wrap}>
            <div className={r.splitCenter}>
              <div>
                <h1 className={r.h1}>Work on problems that matter to patients and students.</h1>
                <p className={r.lead} style={{ marginTop: 24 }}>
                  We care less about titles and more about what you have built, published or taught,
                  and what concrete question you want to work on next.
                </p>
                <div className={r.actions} style={{ marginTop: 32 }}>
                  <a href="mailto:careers@bioergotech.org" className={r.cta}>
                    <span>Write to careers@bioergotech.org</span>
                    <span className={r.ctaArrow} aria-hidden="true">
                      <svg viewBox="0 0 20 20" fill="none">
                        <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" />
                      </svg>
                    </span>
                  </a>
                  <Link href="/about-us" className={r.altLink}>
                    About the Foundation
                  </Link>
                </div>
              </div>

              <div className={r.photoFrame} style={{ aspectRatio: "3 / 2" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/images/Careers/products.webp"
                  alt="Researchers and builders working with bioERGOtech"
                />
              </div>
            </div>
          </div>
        </section>

        <section className={r.band} id="areas">
          <div className={r.wrap}>
            <div className={r.headerRow}>
              <h2 className={r.h2}>Areas where we welcome notes</h2>
              <p className={r.prose}>
                Even when no specific role is listed, we read every thoughtful application.
              </p>
            </div>

            <div className={r.cols2} style={{ marginTop: 48 }}>
              {INTEREST_AREAS.map((area) => (
                <div key={area.title} className={r.ruleItem}>
                  <h3 className={r.h3} style={{ fontSize: 25 }}>
                    {area.title}
                  </h3>
                  <p className={r.prose} style={{ fontSize: 16 }}>
                    {area.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className={r.bandMist}>
          <div className={r.wrap}>
            <div className={r.headerRow}>
              <div>
                <h2 className={r.h2}>Interested?</h2>
                <p className={r.lead} style={{ marginTop: 16 }}>
                  Send your CV and a short note describing something you built or published, and
                  what you want to work on next.
                </p>
              </div>
              <div className={r.actions}>
                <a href="mailto:careers@bioergotech.org" className={r.cta}>
                  <span>careers@bioergotech.org</span>
                  <span className={r.ctaArrow} aria-hidden="true">
                    <svg viewBox="0 0 20 20" fill="none">
                      <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </span>
                </a>
                <Link href="/volontari" className={r.altLink}>
                  Volunteer with us (IT)
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
