import Link from "next/link";
import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import r from "@/app/ribbon.module.css";

export const metadata: Metadata = {
  title: { absolute: "Partner With Us | bioERGOtech Foundation" },
  description:
    "Partner with Fondazione bioERGOtech ETS. Hospitals, universities, schools, companies and institutions collaborate on defined research questions and student mentoring.",
  alternates: { canonical: "/partner-with-us" },
};

const SHAPES = [
  {
    title: "Stay in touch",
    desc: "Follow the work, events, publications and people before deciding whether there is a joint question worth pursuing.",
    needs: "No agreement and nothing owed on either side.",
  },
  {
    title: "Work on one problem",
    desc: "Run a defined piece of work together with a stated question, clear scope, timeline and named people on both sides.",
    needs: "A written agreement covering IP and authorship before work begins.",
  },
  {
    title: "Work across programmes",
    desc: "A standing collaboration spanning more than one programme, often including joint grant applications and student mentoring.",
    needs: "A written agreement and a shared way of selecting what gets taken on next.",
  },
] as const;

const PARTNER_TYPES = [
  {
    title: "Hospitals and clinical centres",
    desc: "Clinical teams exploring decision-support research, cohort studies or observational questions.",
  },
  {
    title: "Universities and research institutes",
    desc: "Principal investigators co-authoring studies, mentoring student teams or applying jointly for European grants.",
  },
  {
    title: "Schools and education partners",
    desc: "Upper-secondary schools and training organisations bringing free AI and biotechnology programmes to students.",
  },
  {
    title: "Biotech, imaging and industrial SMEs",
    desc: "Companies such as founding members Priver and Predict Healthcare sharing practical engineering and clinical expertise.",
  },
  {
    title: "Public institutions",
    desc: "Regional and national bodies supporting scientific training and life-sciences ecosystems.",
  },
  {
    title: "Patient organisations",
    desc: "Groups keeping research questions grounded in real patient experience.",
  },
] as const;

export default function PartnerWithUs() {
  return (
    <div className={r.surface}>
      <Navbar />

      <main>
        <section className={r.hero}>
          <div className={r.wrap}>
            <div className={r.splitCenter}>
              <div>
                <h1 className={r.h1}>Work on concrete questions together.</h1>
                <p className={r.lead} style={{ marginTop: 24 }}>
                  Hospitals, universities, schools and companies partner with Fondazione
                  bioERGOtech ETS on defined research programmes, grant applications and mentored
                  student projects.
                </p>
                <div className={r.actions} style={{ marginTop: 32 }}>
                  <Link href="/join-us" className={r.cta}>
                    <span>Apply to join</span>
                    <span className={r.ctaArrow} aria-hidden="true">
                      <svg viewBox="0 0 20 20" fill="none">
                        <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" />
                      </svg>
                    </span>
                  </Link>
                  <Link href="/contact" className={r.altLink}>
                    Start a conversation
                  </Link>
                </div>
              </div>

              <div className={r.photoFrame} style={{ aspectRatio: "3 / 2" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/images/home-ribbon/16-partner-courtyard-md.webp"
                  alt="Partner organisations gathered in Taranto"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Three collaboration shapes */}
        <section className={r.band} id="tiers">
          <div className={r.wrap}>
            <div className={r.headerRow}>
              <h2 className={r.h2}>How partnerships work</h2>
              <p className={r.prose}>
                Three shapes a collaboration takes. Nothing here is a paid tier; which shape fits
                depends on the question you bring.
              </p>
            </div>

            <div className={r.cols3} style={{ marginTop: 52 }}>
              {SHAPES.map((item) => (
                <div key={item.title} className={r.ruleItem}>
                  <h3 className={r.h3} style={{ fontSize: 28 }}>
                    {item.title}
                  </h3>
                  <p className={r.prose} style={{ fontSize: 16 }}>
                    {item.desc}
                  </p>
                  <p className={r.meta} style={{ marginTop: 8, lineHeight: 1.5 }}>
                    <strong style={{ color: "#1A2332" }}>What it needs:</strong> {item.needs}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Who we partner with */}
        <section className={r.bandMist} id="types">
          <div className={r.wrap}>
            <h2 className={r.h2}>Who we work with</h2>
            <div className={r.cols3} style={{ marginTop: 48 }}>
              {PARTNER_TYPES.map((p) => (
                <div key={p.title} className={r.ruleItem}>
                  <h3 className={r.h3} style={{ fontSize: 23 }}>
                    {p.title}
                  </h3>
                  <p className={r.prose} style={{ fontSize: 15.5 }}>
                    {p.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Closing */}
        <section className={r.bandDark}>
          <div className={r.wrap}>
            <div className={r.headerRow}>
              <div>
                <h2 className={r.h2Dark}>Ready to explore a collaboration?</h2>
                <p className={r.leadDark} style={{ marginTop: 18 }}>
                  Tell us about your organisation and the question you are working on. Every
                  application is reviewed personally.
                </p>
              </div>
              <div className={r.actions}>
                <Link href="/join-us" className={`${r.cta} ${r.ctaOnDark}`}>
                  <span>Apply to join us</span>
                  <span className={r.ctaArrow} aria-hidden="true">
                    <svg viewBox="0 0 20 20" fill="none">
                      <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </span>
                </Link>
                <a href="mailto:partners@bioergotech.org" className={r.altOnDark}>
                  partners@bioergotech.org
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
