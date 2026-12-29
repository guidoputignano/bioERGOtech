import Link from "next/link";
import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { PUBLICATIONS } from "@/lib/publications";
import { TEAM, ADVISORS } from "@/lib/team";
import { COPIA, COPIA_ABOUT } from "@/lib/home/copia";
import r from "@/app/ribbon.module.css";

export const metadata: Metadata = {
  title: { absolute: COPIA_ABOUT.metaTitle },
  description: COPIA_ABOUT.metaDescription,
  alternates: { canonical: "/about-us" },
};

const CORE_VALUES = [
  {
    title: "Servant ambition",
    desc: "We take on hard scientific and educational questions in service of patients and students, pairing ambition with humility.",
  },
  {
    title: "Intelligent agency",
    desc: "We act with autonomy and responsibility, teaching students to build tools carefully and verify what they claim.",
  },
  {
    title: "Sustainable impact",
    desc: "We favour programmes that stay scientifically grounded, publicly accountable and durable over time.",
  },
  {
    title: "Generous excellence",
    desc: "We keep student programmes free and open while holding research and projects to rigorous standards.",
  },
  {
    title: "Proximity to practice",
    desc: "We connect students directly with clinicians, researchers and engineers working on real questions.",
  },
  {
    title: "Adaptive resilience",
    desc: "When data, regulation or experience shows a limit, we document it plainly and adjust our course.",
  },
] as const;

const RIBBON_ECHO = [
  { src: "/assets/images/home-ribbon/12-castle-walk-md.webp", tone: "color" },
  { src: "/assets/images/home-ribbon/19-auditorium-wide-md.webp", tone: "color" },
  { src: "/assets/images/home-ribbon/10-mentor-circle-md.webp", tone: "mid" },
  { src: "/assets/images/home-ribbon/03-researcher-talk-md.webp", tone: "teal" },
  { src: "/assets/images/home-ribbon/04-ponte-girevole-md.webp", tone: "teal" },
] as const;

export default function AboutUs() {
  return (
    <div className={r.surface}>
      <Navbar />

      <main>
        {/* Hero */}
        <section className={r.hero} id="home">
          <div className={r.wrap}>
            <div className={r.split}>
              <div>
                <h1 className={r.h1}>{COPIA_ABOUT.heroTitle}</h1>
                <p className={r.lead} style={{ marginTop: 28 }}>
                  {COPIA_ABOUT.heroIntro}
                </p>
                <div className={r.actions} style={{ marginTop: 32 }}>
                  <Link href="/courses/agentic-ai" className={r.cta}>
                    <span>Start the free AI course</span>
                    <span className={r.ctaArrow} aria-hidden="true">
                      <svg viewBox="0 0 20 20" fill="none">
                        <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" />
                      </svg>
                    </span>
                  </Link>
                  <Link href="/programmes" className={r.altLink}>
                    See research programmes
                  </Link>
                </div>
              </div>

              <div className={r.photoFrame} style={{ aspectRatio: "4 / 3" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/images/home-ribbon/20-community-team-md.webp"
                  alt="Students and researchers together in Taranto"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Published Record & Hubs */}
        <section className={r.bandDark} id="record">
          <div className={r.wrap}>
            <div className={r.headerRow}>
              <h2 className={r.h2Dark}>Where our work has been published.</h2>
              <p className={r.leadDark}>
                Taranto is operational today. Zurich and Riyadh are planned from 2027.
              </p>
            </div>

            <div className={r.cols3} style={{ marginTop: 52 }}>
              {PUBLICATIONS.map((pub) => (
                <a
                  key={pub.doi}
                  href={pub.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={r.ruleItemDark}
                >
                  <span
                    style={{
                      fontFamily: "var(--font-familjen), sans-serif",
                      fontSize: 26,
                      lineHeight: 1.08,
                      letterSpacing: "-0.03em",
                      color: "#2EC4B6",
                    }}
                  >
                    {pub.venue}
                  </span>
                  <span className={r.metaDark}>{pub.year}</span>
                  <p className={r.proseDark} style={{ fontSize: 15.5 }}>
                    {pub.title}
                  </p>
                  <span style={{ fontSize: 13.5, color: "#FFFFFF", marginTop: 6 }}>
                    doi:{pub.doi} ↗
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* How We Work & Commitments */}
        <section className={r.band} id="mission">
          <div className={r.wrap}>
            <div className={r.split}>
              <div>
                <h2 className={r.h2}>{COPIA.visionTitle}</h2>
                {COPIA.visionParagraphs.map((para) => (
                  <p key={para.slice(0, 24)} className={r.prose} style={{ marginTop: 22 }}>
                    {para}
                  </p>
                ))}
              </div>

              <div className={r.cols2} style={{ gap: "32px 36px" }}>
                {COPIA.commitments.map((c) => (
                  <div key={c.title} className={r.ruleItem}>
                    <h3 className={r.h3} style={{ fontSize: 24 }}>
                      {c.title}
                    </h3>
                    <p className={r.prose} style={{ fontSize: 15.5 }}>
                      {c.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Restrained color-to-teal ribbon echo */}
            <div className={r.ribbonStrip} style={{ marginTop: 72 }} aria-hidden="true">
              {RIBBON_ECHO.map((tile) => (
                <div
                  key={tile.src}
                  className={`${r.ribbonStripTile} ${
                    tile.tone === "teal"
                      ? r.ribbonStripTeal
                      : tile.tone === "mid"
                        ? r.ribbonStripMid
                        : ""
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={tile.src} alt="" loading="lazy" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Timeline / Story */}
        <section className={r.bandMist} id="story">
          <div className={r.wrap}>
            <div className={r.headerRow}>
              <h2 className={r.h2}>{COPIA.storyTitle}</h2>
              <p className={r.prose}>{COPIA.storyIntro}</p>
            </div>

            <div className={r.ledger} style={{ marginTop: 48 }}>
              {COPIA.timeline.map((m) => (
                <div
                  key={m.title}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(12, minmax(0, 1fr))",
                    columnGap: 32,
                    alignItems: "baseline",
                    padding: "22px 0",
                    borderBottom: "1px solid #E8EDF3",
                  }}
                  className="about-timeline-row"
                >
                  <span style={{ gridColumn: "1 / span 2", fontSize: 14.5, fontWeight: 500, color: "#1A2332" }}>
                    {m.when}
                  </span>
                  <span className={r.ledgerTitle} style={{ gridColumn: "3 / span 4", fontSize: 22 }}>
                    {m.title}
                  </span>
                  <span className={r.ledgerDesc} style={{ gridColumn: "7 / span 6" }}>
                    {m.text}
                  </span>
                </div>
              ))}
              <style>{`
                @media (max-width: 960px) {
                  .about-timeline-row {
                    grid-template-columns: 1fr !important;
                    gap: 6px !important;
                  }
                  .about-timeline-row > * {
                    grid-column: 1 / -1 !important;
                  }
                }
              `}</style>
            </div>
          </div>
        </section>

        {/* Founder Note */}
        <section className={r.band} id="founder">
          <div className={r.wrap}>
            <div className={r.splitCenter}>
              <div style={{ maxWidth: 360 }}>
                <div className={r.photoFrame} style={{ aspectRatio: "1 / 1" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/assets/images/About-us/Guido-Putignano.webp"
                    alt="Guido Putignano, President and Founder of bioERGOtech Foundation"
                    loading="lazy"
                  />
                </div>
              </div>
              <div>
                <blockquote className={r.quoteBlock}>
                  We founded bioERGOtech because too many promising ideas remain trapped between the
                  lab bench and patient care. Supporting researchers and training young people to
                  build real scientific tools are two halves of the same work.
                </blockquote>
                <p style={{ marginTop: 22, fontWeight: 500, fontSize: 18 }}>Guido Putignano</p>
                <p className={r.meta} style={{ marginTop: 2 }}>
                  President and Founder, Fondazione bioERGOtech ETS
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Core Values */}
        <section className={r.bandMist} id="values">
          <div className={r.wrap}>
            <h2 className={r.h2}>How we work</h2>
            <div className={r.cols3} style={{ marginTop: 48 }}>
              {CORE_VALUES.map((v) => (
                <div key={v.title} className={r.ruleItem}>
                  <h3 className={r.h3} style={{ fontSize: 24 }}>
                    {v.title}
                  </h3>
                  <p className={r.prose} style={{ fontSize: 15.5 }}>
                    {v.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Leadership & Advisory Board */}
        <section className={r.band} id="team">
          <div className={r.wrap}>
            <div className={r.headerRow}>
              <h2 className={r.h2}>People</h2>
              <p className={r.prose}>
                Leadership, scientific advisors and the wider team. Principal investigators also have
                dedicated pages on{" "}
                <Link href="/people" className={r.altLink}>
                  People
                </Link>
                .
              </p>
            </div>

            <h3 className={r.h3} style={{ marginTop: 56, marginBottom: 28 }}>
              Leadership
            </h3>
            <div className={r.cols3}>
              {TEAM.map((p) => (
                <div key={p.name} className={r.ruleItem}>
                  <div
                    style={{
                      width: 84,
                      height: 84,
                      overflow: "hidden",
                      marginBottom: 8,
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.img}
                      alt={`${p.name}, ${p.role}`}
                      loading="lazy"
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                    />
                  </div>
                  <h4
                    style={{
                      fontFamily: "var(--font-familjen), sans-serif",
                      fontSize: 22,
                      letterSpacing: "-0.02em",
                    }}
                  >
                    {p.name}
                  </h4>
                  <span style={{ fontSize: 14.5, fontWeight: 500, color: "#1A2332" }}>
                    {p.role}
                  </span>
                  <p className={r.meta} style={{ lineHeight: 1.5 }}>
                    {p.desc}
                  </p>
                  {p.href && (
                    <Link
                      href={p.href}
                      className={r.altLink}
                      style={{ width: "fit-content", marginTop: 6, fontSize: 14.5 }}
                    >
                      Research and publications
                    </Link>
                  )}
                </div>
              ))}
            </div>

            <h3 className={r.h3} style={{ marginTop: 72, marginBottom: 28 }}>
              Advisory Board
            </h3>
            <div className={r.cols3}>
              {ADVISORS.map((p) => (
                <div key={p.name} className={r.ruleItem}>
                  <div
                    style={{
                      width: 84,
                      height: 84,
                      overflow: "hidden",
                      marginBottom: 8,
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.img}
                      alt={`${p.name}, ${p.role}`}
                      loading="lazy"
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                    />
                  </div>
                  <h4
                    style={{
                      fontFamily: "var(--font-familjen), sans-serif",
                      fontSize: 22,
                      letterSpacing: "-0.02em",
                    }}
                  >
                    {p.name}
                  </h4>
                  <span style={{ fontSize: 14.5, fontWeight: 500, color: "#1A2332" }}>
                    {p.role}
                  </span>
                  <p className={r.meta} style={{ lineHeight: 1.5 }}>
                    {p.desc}
                  </p>
                  {p.href && (
                    <Link
                      href={p.href}
                      className={r.altLink}
                      style={{ width: "fit-content", marginTop: 6, fontSize: 14.5 }}
                    >
                      Research and publications
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Closing */}
        <section className={r.bandMist} id="get-involved">
          <div className={r.wrap}>
            <div className={r.headerRow}>
              <div>
                <h2 className={r.h2}>Work with the Foundation.</h2>
                <p className={r.lead} style={{ marginTop: 18 }}>
                  Start the free course, mentor a student team, or bring us a research question.
                </p>
              </div>
              <div className={r.actions}>
                <Link href="/courses/agentic-ai" className={r.cta}>
                  <span>Start the free AI course</span>
                  <span className={r.ctaArrow} aria-hidden="true">
                    <svg viewBox="0 0 20 20" fill="none">
                      <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </span>
                </Link>
                <Link href="/partner-with-us" className={r.altLink}>
                  Partner with us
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
