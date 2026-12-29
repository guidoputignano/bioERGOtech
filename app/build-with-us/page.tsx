import Link from "next/link";
import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { AREAS } from "@/lib/areas";
import r from "@/app/ribbon.module.css";

export const metadata: Metadata = {
  title: { absolute: "Build With Us | Ecosystem Support for Life-Sciences Teams" },
  description:
    "Support for early-stage life-sciences researchers and teams from Fondazione bioERGOtech ETS: clinical feedback, grant navigation, mentorship and ecosystem connections.",
  alternates: { canonical: "/build-with-us" },
};

const STAGES = [
  {
    title: "Validate",
    duration: "3 to 6 months",
    desc: "Test whether a research finding addresses a real clinical or operational need before committing to company formation.",
    items: [
      "Clinical need review with healthcare advisors",
      "Technical and regulatory boundary check",
      "Grant and regional funding mapping",
      "Feedback from domain researchers and mentors",
    ],
  },
  {
    title: "Build",
    duration: "6 to 12 months",
    desc: "Develop a working prototype with mentoring, early regulatory awareness and targeted introductions to partners.",
    items: [
      "Connections to partner facilities and mentors",
      "Biotech and computational architecture feedback",
      "Early regulatory and compliance orientation",
      "Introductions to regional and European investors",
    ],
  },
  {
    title: "Scale",
    duration: "12+ months",
    desc: "Support teams moving toward clinical pilots, institutional partnerships and international follow-on funding.",
    items: [
      "Introductions to hospitals and industry partners",
      "Joint European and regional grant applications",
      "Ecosystem access across Taranto and international partners",
      "Pilot design and evaluation framing",
    ],
  },
] as const;

const PORTFOLIO = [
  {
    name: "OncoTarget",
    type: "Diagnostics",
    desc: "UZH Zurich spin-off developing organoid-based cancer diagnostics.",
  },
  {
    name: "CranioTech",
    type: "Medical devices",
    desc: "Italian startup developing physiological pattern measurement technology.",
  },
  {
    name: "Xperbot",
    type: "Robotics and physical AI",
    desc: "European distributor for robotics technology and physical AI development.",
  },
] as const;

export default function BuildWithUs() {
  return (
    <div className={r.surface}>
      <Navbar />

      <main>
        <section className={r.hero}>
          <div className={r.wrap}>
            <div className={r.splitCenter}>
              <div>
                <h1 className={r.h1}>Move from a scientific question to a validated project.</h1>
                <p className={r.lead} style={{ marginTop: 24 }}>
                  Alongside our free student programmes, Fondazione bioERGOtech ETS supports
                  researchers and early teams through clinical feedback, grant navigation,
                  mentorship and ecosystem introductions.
                </p>
                <div className={r.actions} style={{ marginTop: 32 }}>
                  <a href="mailto:build@bioergotech.org" className={r.cta}>
                    <span>Write to build@bioergotech.org</span>
                    <span className={r.ctaArrow} aria-hidden="true">
                      <svg viewBox="0 0 20 20" fill="none">
                        <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" />
                      </svg>
                    </span>
                  </a>
                  <Link href="/navigator" className={r.altLink}>
                    Grant and Funding Navigator
                  </Link>
                </div>
              </div>

              <div className={r.photoFrame} style={{ aspectRatio: "3 / 2" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/images/home-ribbon/22-partners-stage-md.webp"
                  alt="Founders and institutional partners collaborating at bioERGOtech"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Stages */}
        <section className={r.band} id="programs">
          <div className={r.wrap}>
            <div className={r.headerRow}>
              <h2 className={r.h2}>Enter at the stage that matches your work.</h2>
              <p className={r.prose}>
                Support is structured around realistic milestones rather than fixed cohorts.
              </p>
            </div>

            <div className={r.cols3} style={{ marginTop: 52 }}>
              {STAGES.map((stage) => (
                <div key={stage.title} className={r.ruleItem}>
                  <span style={{ fontSize: 13.5, fontWeight: 500, color: "#1A2332" }}>
                    {stage.duration}
                  </span>
                  <h3 className={r.h3} style={{ fontSize: 30 }}>
                    {stage.title}
                  </h3>
                  <p className={r.prose} style={{ fontSize: 15.5 }}>
                    {stage.desc}
                  </p>
                  <ul
                    style={{
                      margin: "10px 0 0",
                      paddingLeft: 18,
                      display: "flex",
                      flexDirection: "column",
                      gap: 7,
                    }}
                  >
                    {stage.items.map((item) => (
                      <li key={item} className={r.meta} style={{ lineHeight: 1.45 }}>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Ecosystem companies */}
        <section className={r.bandMist} id="portfolio">
          <div className={r.wrap}>
            <h2 className={r.h2}>Teams in our network</h2>
            <div className={r.cols3} style={{ marginTop: 44 }}>
              {PORTFOLIO.map((c) => (
                <div key={c.name} className={r.ruleItem}>
                  <span style={{ fontSize: 13.5, fontWeight: 500, color: "#1A2332" }}>
                    {c.type}
                  </span>
                  <h3 className={r.h3} style={{ fontSize: 26 }}>
                    {c.name}
                  </h3>
                  <p className={r.prose} style={{ fontSize: 15.5 }}>
                    {c.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Areas we work in */}
        <section className={r.band} id="ventures">
          <div className={r.wrap}>
            <div className={r.headerRow}>
              <h2 className={r.h2}>Areas we work in</h2>
              <p className={r.prose}>
                One area currently has a written page describing the work and people behind it. The
                others are directions we work in and have not been written up yet.
              </p>
            </div>

            <div className={r.ledger} style={{ marginTop: 44 }}>
              {AREAS.map((a) =>
                a.page ? (
                  <Link
                    key={a.id}
                    href={`/areas/${a.id}`}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(12, minmax(0, 1fr))",
                      columnGap: 32,
                      alignItems: "baseline",
                      padding: "22px 0",
                      borderBottom: "1px solid #E8EDF3",
                    }}
                    className="build-area-row"
                  >
                    <span className={r.ledgerTitle} style={{ gridColumn: "1 / span 6" }}>
                      {a.label}
                    </span>
                    <span className={r.ledgerStage} style={{ gridColumn: "7 / span 5", textAlign: "left" }}>
                      Read area page
                    </span>
                    <span className={r.ledgerArrow} style={{ gridColumn: "12 / span 1" }} aria-hidden="true">
                      →
                    </span>
                  </Link>
                ) : (
                  <div
                    key={a.id}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(12, minmax(0, 1fr))",
                      columnGap: 32,
                      alignItems: "baseline",
                      padding: "22px 0",
                      borderBottom: "1px solid #E8EDF3",
                      opacity: 0.62,
                    }}
                    className="build-area-row"
                  >
                    <span className={r.ledgerTitle} style={{ gridColumn: "1 / span 6" }}>
                      {a.label}
                    </span>
                    <span className={r.meta} style={{ gridColumn: "7 / span 6" }}>
                      Not yet written up
                    </span>
                  </div>
                ),
              )}
              <style>{`
                @media (max-width: 767px) {
                  .build-area-row {
                    grid-template-columns: 1fr !important;
                    gap: 4px !important;
                  }
                  .build-area-row > * {
                    grid-column: 1 / -1 !important;
                  }
                }
              `}</style>
            </div>
          </div>
        </section>

        {/* Closing */}
        <section className={r.bandDark} id="apply">
          <div className={r.wrap}>
            <div className={r.headerRow}>
              <div>
                <h2 className={r.h2Dark}>Tell us what you are working on.</h2>
                <p className={r.leadDark} style={{ marginTop: 18 }}>
                  Email build@bioergotech.org with the problem, your current stage and what remains
                  unproven. Every note is read personally.
                </p>
              </div>
              <div className={r.actions}>
                <a href="mailto:build@bioergotech.org" className={`${r.cta} ${r.ctaOnDark}`}>
                  <span>Write to us</span>
                  <span className={r.ctaArrow} aria-hidden="true">
                    <svg viewBox="0 0 20 20" fill="none">
                      <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </span>
                </a>
                <Link href="/join-us" className={r.altOnDark}>
                  Join the Foundation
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
