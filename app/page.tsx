import Link from "next/link";
import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { PhotoRibbon } from "@/components/home/photo-ribbon";
import { AudienceSwitcher } from "@/components/home/audience-switcher";
import { SiteFooter } from "@/components/site-footer";
import {
  COURSE_PHASES_HOME,
  COURSE_TRACKS_HOME,
  IMPACT_ANCHORS,
  RESEARCH_ONE_LINERS,
} from "@/components/home/home-data";
import { PROGRAMMES } from "@/lib/programmes";
import { PUBLICATIONS } from "@/lib/publications";
import { numeriHome, vociNumeri } from "@/lib/home/numeri";
import s from "./home.module.css";

const TITOLO = "bioERGOtech Foundation: biology, therefore technology";
const DESCRIZIONE =
  "bioERGOtech is a non-profit research foundation in Taranto. We support life-sciences researchers and teach students to build AI agents for health, sport and longevity.";
const IMMAGINE = "https://www.bioergotech.org/assets/images/og-brand.jpg";

export const metadata: Metadata = {
  title: { absolute: TITOLO },
  description: DESCRIZIONE,
  alternates: { canonical: "/" },
  openGraph: {
    title: TITOLO,
    description: DESCRIZIONE,
    url: "https://www.bioergotech.org",
    images: [
      {
        url: IMMAGINE,
        width: 1200,
        height: 630,
        alt: "bioERGOtech Foundation: biology, therefore technology",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITOLO,
    description: DESCRIZIONE,
    images: [IMMAGINE],
  },
};

export const revalidate = 3600;

const FEATURED_PROGRAMME_SLUGS = [
  "cancer-risk-after-inflammatory-disease",
  "which-subgroups-carry-which-risk",
  "evidence-brief-for-a-tumour-board",
  "cohorts-too-small-to-analyse",
] as const;

const FEATURED_PROGRAMMES = FEATURED_PROGRAMME_SLUGS.map((slug) =>
  PROGRAMMES.find((p) => p.slug === slug),
).filter((p): p is (typeof PROGRAMMES)[number] => Boolean(p));

export default async function Home() {
  const numeri = await numeriHome();
  const liveEntries = vociNumeri(numeri).map((item) => ({
    ...item,
    etichetta: item.etichetta.replace(
      "people already registered for Vivere più a lungo",
      "people who registered for Vivere più a lungo",
    ),
  }));

  return (
    <div className={s.page}>
      <Navbar />

      <main>
        {/* Section 1: Hero with flowing photo ribbon */}
        <section className={s.hero} id="home" aria-label="Introduction">
          <div className={s.heroStage}>
            <PhotoRibbon variant="hero" className={s.heroCanvasDesktop} />

            <h1 className={s.heroHeadline}>
              <span className={s.wordTop}>Biology,</span>
              <span className={s.wordErgo}>therefore</span>
              <span className={s.heroCanvasMobileWrap}>
                <PhotoRibbon variant="hero" className={s.heroCanvasMobile} />
              </span>
              <span className={s.wordBottom}>technology.</span>
            </h1>

            <div className={s.heroIntro}>
              <p>
                bioERGOtech is a non-profit research foundation in Taranto. We support life-sciences
                researchers. Today most of our work is teaching students to build AI agents for
                health, sport and longevity.
              </p>
              <div className={s.heroActs}>
                <Link href="/courses/agentic-ai" className={s.cta}>
                  <span>Start the free AI course</span>
                  <span className={s.ctaArrow} aria-hidden="true">
                    <svg viewBox="0 0 20 20" fill="none">
                      <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </span>
                </Link>
                <Link href="/programmes" className={s.altLink}>
                  For researchers
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Interactive audience switcher */}
        <AudienceSwitcher />

        {/* Section 3: Ten-week course as a travelling ribbon path */}
        <section className={s.courseSection} id="course">
          <div className={s.wrap}>
            <div className={s.courseHead}>
              <h2 className={s.courseHeadline}>Ten weeks. One working agent.</h2>
              <p className={s.courseLead}>
                Free, online, 21 guided lessons in 4 to 6 hours a week. No coding required, and
                everything you build stays yours.
              </p>
            </div>

            <div className={s.journeyStage}>
              <svg
                className={s.journeyArc}
                viewBox="0 0 1360 160"
                preserveAspectRatio="none"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M 40 62 C 260 40, 390 138, 620 96 C 850 54, 1020 144, 1320 92"
                  stroke="#2EC4B6"
                  strokeWidth="1.5"
                  strokeOpacity="0.45"
                />
              </svg>

              <div className={s.journeyStops}>
                {COURSE_PHASES_HOME.map((phase) => (
                  <div key={phase.name} className={s.journeyStop}>
                    <div
                      className={`${s.stopPhoto} ${
                        phase.tone === "soft"
                          ? s.stopSoft
                          : phase.tone === "mid"
                            ? s.stopMid
                            : phase.tone === "teal"
                              ? s.stopTeal
                              : ""
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={phase.photo} alt="" loading="lazy" />
                    </div>
                    <div className={s.stopMeta}>
                      <h3 className={s.stopName}>{phase.name}</h3>
                      <span className={s.stopWeeks}>{phase.weeks}</span>
                    </div>
                    <p className={s.stopText}>{phase.summary}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className={s.courseFoot}>
              <div className={s.trackInline} aria-label="Three technical tracks">
                {COURSE_TRACKS_HOME.map((track) => (
                  <span key={track.name} className={s.trackChip}>
                    <strong>{track.name}:</strong> {track.tools}
                  </span>
                ))}
              </div>

              <Link href="/courses/agentic-ai" className={s.cta}>
                <span>Start the free AI course</span>
                <span className={s.ctaArrow} aria-hidden="true">
                  <svg viewBox="0 0 20 20" fill="none">
                    <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" />
                  </svg>
                </span>
              </Link>
            </div>
          </div>
        </section>

        {/* Section 4: Schools & Taranto */}
        <section className={s.schoolsSection} id="schools">
          <div className={s.wrap}>
            <div className={s.schoolsGrid}>
              <div className={s.schoolsPhotoFrame}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/images/home-ribbon/08-cloister-students-lg.webp"
                  alt="High-school students filling the cloister courtyard in Taranto"
                  loading="lazy"
                />
              </div>

              <div className={s.schoolsCopy}>
                <h2>Built in Taranto, open to schools.</h2>
                <p>
                  With SafesPro, we run a free biotechnology and AI programme for upper-secondary
                  schools across Taranto and its province. On 10 December 2026, the ten top school
                  projects went on stage at PalaMazzola.
                </p>

                <div className={s.schoolsLinks}>
                  <Link href="/eventi/vivere-piu-a-lungo/licei" className={s.schoolsRowLink}>
                    <span>School programme</span>
                    <span className={s.schoolsRowMeta}>Taranto →</span>
                  </Link>
                  <Link href="/eventi/vivere-piu-a-lungo/universita" className={s.schoolsRowLink}>
                    <span>University track</span>
                    <span className={s.schoolsRowMeta}>Mentored research →</span>
                  </Link>
                  <Link href="/eventi/vivere-piu-a-lungo/talk" className={s.schoolsRowLink}>
                    <span>Talks with experts</span>
                    <span className={s.schoolsRowMeta}>Online →</span>
                  </Link>
                  <Link href="/eventi/vivere-piu-a-lungo" className={s.schoolsRowLink}>
                    <span>Vivere più a lungo 2026</span>
                    <span className={s.schoolsRowMeta}>Event recap →</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 5: Research & Support for Researchers */}
        <section className={s.researchSection} id="research">
          <div className={s.wrap}>
            <div className={s.researchHeader}>
              <h2>Research that states its limits.</h2>
              <p>
                Every programme publishes what exists today, what it does not do, and what has not
                been established.
              </p>
            </div>

            <div className={s.researchLedger}>
              {FEATURED_PROGRAMMES.map((prog) => (
                <Link key={prog.slug} href={`/programmes/${prog.slug}`} className={s.researchRow}>
                  <span className={s.researchTitle}>{prog.title}</span>
                  <span className={s.researchSummary}>
                    {RESEARCH_ONE_LINERS[prog.slug] ?? prog.summary}
                  </span>
                  <span className={s.researchStage}>{prog.stage}</span>
                  <span className={s.researchArrow} aria-hidden="true">
                    →
                  </span>
                </Link>
              ))}
            </div>

            <div className={s.researchSupportGrid}>
              <div className={s.pubBlock}>
                <div>
                  <h3>Published record</h3>
                  <div className={s.pubList}>
                    {PUBLICATIONS.map((pub) => (
                      <a
                        key={pub.doi}
                        href={pub.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={s.pubRow}
                      >
                        <span className={s.pubVenue}>{pub.venue}</span>
                        <span className={s.pubYear}>{pub.year} ↗</span>
                      </a>
                    ))}
                  </div>
                </div>

                <div className={s.pubAllLinks}>
                  <Link href="/programmes" className={s.altLink}>
                    All six programmes
                  </Link>
                  <Link href="/agents" className={s.altLink}>
                    Software artefacts
                  </Link>
                  <Link href="/people" className={s.altLink}>
                    People
                  </Link>
                </div>
              </div>

              <div className={s.navigatorBlock}>
                <div>
                  <h3>Find funding schemes that fit your work.</h3>
                  <p>
                    Check European and Italian grants in minutes with our free Grant and Funding
                    Navigator.
                  </p>
                </div>
                <div className={s.navigatorActions}>
                  <Link href="/navigator" className={`${s.cta} ${s.ctaOnDark}`}>
                    <span>Open the Grant Navigator</span>
                    <span className={s.ctaArrow} aria-hidden="true">
                      <svg viewBox="0 0 20 20" fill="none">
                        <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" />
                      </svg>
                    </span>
                  </Link>
                  <Link href="/contact" className={s.altOnDark}>
                    Bring us a problem
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 6: Monumental Impact Figures */}
        <section className={s.impactSection} id="impact">
          <div className={s.wrap}>
            <div className={s.impactGrid}>
              <div className={s.impactBandList}>
                {IMPACT_ANCHORS.map((item) => (
                  <Link key={item.figure} href={item.href} className={s.impactBand}>
                    <span className={s.figureValue}>{item.figure}</span>
                    <span className={s.figureLabel}>{item.label}</span>
                  </Link>
                ))}
              </div>

              <div className={s.impactAside}>
                <h2>Rooted in Taranto.</h2>
                <p>
                  Operational in Taranto with founding members Priver and Predict Healthcare.
                </p>
                <div className={s.impactPhoto}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/assets/images/home-ribbon/12-castle-walk-lg.webp"
                    alt="Visitors walking toward Castello Aragonese in Taranto"
                    loading="lazy"
                  />
                </div>
              </div>
            </div>

            {liveEntries.length >= 3 && (
              <div className={s.liveBand}>
                <div className={s.liveHeader}>
                  <h3 className={s.liveTitle}>Programme totals</h3>
                  <span className={s.liveNote}>Live database counts, updated hourly</span>
                </div>
                <div className={s.liveList}>
                  {liveEntries.map((entry) => (
                    <div key={entry.etichetta} className={s.liveItem}>
                      <span className={s.liveNum}>{entry.valore.toLocaleString("en-GB")}</span>
                      <span className={s.liveLabel}>{entry.etichetta}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Section 7: Clean Architectural Closing CTA */}
        <section className={s.closingSection} id="start">
          <div className={s.wrap}>
            <div className={s.closingInner}>
              <h2>Start building, or bring us a problem.</h2>
              <div className={s.closingRight}>
                <p>
                  Join the free 10-week Agentic AI course, mentor a team, or write to us about a
                  research question.
                </p>
                <div className={s.closingActions}>
                  <Link href="/courses/agentic-ai" className={s.cta}>
                    <span>Start the free AI course</span>
                    <span className={s.ctaArrow} aria-hidden="true">
                      <svg viewBox="0 0 20 20" fill="none">
                        <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" />
                      </svg>
                    </span>
                  </Link>
                  <div className={s.closingQuietRow}>
                    <Link href="/partner-with-us" className={s.altLink}>
                      Partner with us
                    </Link>
                    <Link href="/contact" className={s.altLink}>
                      Contact
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
