import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { FaqSection } from "@/components/faq-section";
import { DigitalScientistWalkthrough } from "@/components/home/digital-scientist-walkthrough";
import {
  MODERATRICE,
  PARTNER_PUBBLICI,
  RELATORI_PUBBLICI,
  SESSIONS,
  STATS,
} from "@/app/eventi/vivere-piu-a-lungo/content";
import { LICEI } from "@/app/eventi/vivere-piu-a-lungo/licei/content";
import { luogoTalk, prossimoTalk, talkPath } from "@/app/eventi/vivere-piu-a-lungo/talk/content";
import { numeriHome, vociNumeri } from "@/lib/home/numeri";
import { COPIA } from "@/lib/home/copia";
import { PUBLICATIONS } from "@/lib/publications";
import { PROGRAMMES, STAGE_STYLE } from "@/lib/programmes";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Compass,
  FlaskConical,
  GraduationCap,
  MapPin,
  School,
  Users,
  Video,
} from "lucide-react";
import s from "./home.module.css";

const TITOLO = "bioERGOtech Foundation: life-sciences research and free student training";
const DESCRIZIONE =
  "Fondazione bioERGOtech ETS is a non-profit life-sciences research foundation in Taranto, Italy. Today its main active work is free education where high-school and university students build digital scientists.";
const IMMAGINE = "https://www.bioergotech.org/assets/images/og-home.jpg";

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
        alt: "bioERGOtech Foundation: Biology, therefore technology",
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

const EVENTO = "/eventi/vivere-piu-a-lungo";

const formatHours = (o: string) => {
  const cleaned = o.replace(/^dalle\s+/i, "").replace(/\s+alle\s+/i, " to ");
  const [da, a] = cleaned.split(" . ");
  return a ? `${da} to ${a}` : cleaned;
};

const ARCHIVE_STAT_LABEL_EN: Record<string, string> = {
  Giornate: "Days",
  Panel: "Panels",
  "Relatori e ospiti": "Speakers and guests",
  "Progetti dei ragazzi": "Student projects on stage",
  Premi: "Awards",
};

const IN_PRIMO_PIANO = [
  "vezzali",
  "montano",
  "raffaeli",
  "bortuzzo",
  "abbagnale",
  "schettini",
  "montervino",
  "bianco",
  "siciliano",
  "botticelli",
  "loizzo",
  "tari",
];

const RELATORI_HOME = [
  ...IN_PRIMO_PIANO.map((id) => RELATORI_PUBBLICI.find((r) => r.id === id)).filter(
    (r): r is (typeof RELATORI_PUBBLICI)[number] => Boolean(r)
  ),
  ...RELATORI_PUBBLICI.filter((r) => !IN_PRIMO_PIANO.includes(r.id)),
];

const VOLTI = 11;

const NEWS = [
  {
    href: "/articles/news-hands-on-experience-gap-2026",
    img: "/assets/images/Home/Automation.webp",
    data: "July 2026",
    titolo: "The hands-on experience gap",
    testo:
      "Are digital scientists replacing the field work young researchers need? Our position: integration, not substitution.",
  },
  {
    href: "/articles/newsletter-june-2026",
    img: "/assets/images/Home/Ecosystem.webp",
    data: "June 2026",
    titolo: "Founding edition: a foundation is born",
    testo:
      "The first edition of our newsletter: who we are, our work in Taranto, and our first two ecosystem members.",
  },
  {
    href: "/articles/news-lorenzo-tarricone-2025",
    img: "/assets/images/News/Lorenzo_Tarricone/IMG_28041.jpg",
    data: "July 2025",
    titolo: "Lorenzo Tarricone: science, innovation and dreams",
    testo:
      "A DPhil researcher at Oxford who spoke to students at the Taranto Biotech Days on connecting academic work with patient impact.",
  },
];

const ARCHIVE_DAYS_EN = [
  {
    slug: "giorno-1",
    dateLabel: "10 December 2026 · Day 1",
    title: "Sport, longevity and student prototypes on stage",
    description:
      "Olympic champions, physicians, and scientists joined ten finalist high-school teams at PalaMazzola to examine how AI supports health, sport, and ageing.",
    venue: "PalaMazzola, Taranto",
  },
  {
    slug: "giorno-2",
    dateLabel: "11 December 2026 · Day 2",
    title: "Research, policy and the public conversation",
    description:
      "Panels at Teatro Fusco brought together clinicians, educators, and institutional partners to discuss responsible AI in healthcare and education.",
    venue: "Teatro Fusco, Taranto",
  },
];

export default async function Home() {
  const talk = prossimoTalk();
  const altriVolti = Math.max(0, RELATORI_HOME.length + 1 - VOLTI);
  const numeri = await numeriHome();
  const elenco = vociNumeri(numeri);

  return (
    <div className={s.page}>
      <Navbar />

      <main>
        {/* ── Editorial Masthead Hero ── */}
        <header className={s.hero} id="home">
          <div className={s.wrap}>
            <div className={s.heroGrid}>
              <div>
                <div className={s.heroMeta}>
                  <span>{COPIA.heroKicker}</span>
                  <span className={s.heroMetaDivider} aria-hidden="true">/</span>
                  <span>Biology, therefore technology</span>
                </div>
                <h1 className={s.heroTitle}>
                  A life-sciences research foundation <em>training students first</em>.
                </h1>
                <p className={s.heroLead}>
                  We exist to support life-sciences researchers and strengthen the
                  ecosystem from Taranto. Right now, our main active work is free
                  education: high-school and university programmes where students
                  build and scrutinise digital scientists for health, sport, and
                  longevity.
                </p>
                <div className={s.heroActions}>
                  <Link href="/courses/agentic-ai" className="btn-primary">
                    <span>Start the free AI course</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <Link href="/programmes" className="btn-outline">
                    <span>Explore research programmes</span>
                  </Link>
                </div>
              </div>

              <figure className={s.heroFigure}>
                <div className={s.heroPhotoFrame}>
                  <Image
                    src="/assets/images/Taranto/Collaborative/IMG_2756.webp"
                    alt="Upper-secondary school students attending a life-sciences session hosted by bioERGOtech in Taranto"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 520px"
                  />
                </div>
                <figcaption className={s.heroCaption}>
                  <span className={s.heroCaptionCode}>Fig. 01 · Taranto</span>
                  <span className={s.heroCaptionText}>
                    Students and researchers gathered at the Taranto Biotech Days, the
                    public event that led to the founding of Fondazione bioERGOtech ETS.
                  </span>
                </figcaption>
              </figure>
            </div>
          </div>
        </header>

        {/* ── Institutional Fact Ledger ── */}
        <section className={s.ledger} aria-label="Foundation summary">
          <div className={s.wrap}>
            <div className={s.ledgerGrid}>
              <div className={s.ledgerCell}>
                <span className={s.ledgerValue}>10 weeks · Free</span>
                <span className={s.ledgerLabel}>
                  Online Agentic AI course open to high-school students across 3 tracks
                </span>
              </div>
              <div className={s.ledgerCell}>
                <span className={s.ledgerValue}>{PUBLICATIONS.length} papers</span>
                <span className={s.ledgerLabel}>
                  Peer-reviewed publications in Nature Reviews Bioengineering, Cancers, and Frontiers
                </span>
              </div>
              <div className={s.ledgerCell}>
                <span className={s.ledgerValue}>{PROGRAMMES.length} studies</span>
                <span className={s.ledgerLabel}>
                  Documented research programmes with explicit stages and regulatory limits
                </span>
              </div>
              <div className={s.ledgerCell}>
                <span className={s.ledgerValue}>ETS · 2025</span>
                <span className={s.ledgerLabel}>
                  Non-profit participation foundation established in Taranto, Italy
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ── Signature Interactive Section: Digital Scientist Walkthrough ── */}
        <section className={s.band} id="digital-scientists">
          <div className={s.wrap}>
            <div className={s.sectionGrid}>
              <div>
                <span className={s.sectionKicker}>Method · Digital Scientists</span>
                <h2 className={s.h2}>AI agents assist. A person decides.</h2>
                <p className={s.lead}>
                  In our student programmes, a digital scientist is not a black box.
                  It is a structured agent built around a concrete question in health,
                  sport, or environmental biology: it reads primary sources, runs a
                  verifiable check, states its uncertainty, and hands the judgement
                  back to a human expert.
                </p>
                <div className="space-y-4 pt-4 border-t border-[#DDD6C8]">
                  <div>
                    <h3 className="font-sans text-[0.92rem] font-semibold text-[#171714] mb-1">
                      Build first, interrogate everything
                    </h3>
                    <p className="text-[0.88rem] text-[#525049] leading-relaxed m-0">
                      Students learn faster when they construct a working prototype and
                      defend its failure modes in front of researchers and clinicians.
                    </p>
                  </div>
                  <div>
                    <h3 className="font-sans text-[0.92rem] font-semibold text-[#171714] mb-1">
                      Explicit limits on every project
                    </h3>
                    <p className="text-[0.88rem] text-[#525049] leading-relaxed m-0">
                      Every course deliverable requires an ethics review covering
                      privacy, bias, transparency, and accountability.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <DigitalScientistWalkthrough />
              </div>
            </div>
          </div>
        </section>

        {/* ── Active Education & Training Programmes ── */}
        <section className={s.bandWarm} id="programmes">
          <div className={s.wrap}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12 items-end">
              <div className="lg:col-span-7">
                <span className={s.sectionKicker}>Active Education · Free of Charge</span>
                <h2 className={s.h2}>Four free training tracks for students</h2>
              </div>
              <div className="lg:col-span-5">
                <p className="text-[0.96rem] text-[#525049] leading-relaxed m-0">
                  Education is the heart of our day-to-day activity. Each track can be
                  followed independently, with no tuition fee and no prior coding
                  experience required to begin.
                </p>
              </div>
            </div>

            <div className={s.programmesGrid}>
              {/* Featured: 10-week Online Agentic AI Course */}
              <div className={s.progFeatured}>
                <Link href="/courses/agentic-ai" className={s.progCard}>
                  <div className={s.progMeta}>
                    <span className={`${s.progTag} ${s.progTagAccent}`}>Open online</span>
                    <span className={s.progTag}>10 weeks</span>
                    <span className={s.progTag}>21+ lessons</span>
                    <span className={s.progTag}>Free</span>
                  </div>
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <h3>Agentic AI High School Innovation Program</h3>
                    <GraduationCap className="w-5 h-5 text-[#00665F] shrink-0 mt-1" aria-hidden="true" />
                  </div>
                  <p>
                    Go from understanding how large language models and tools work to
                    shipping a documented agent prototype across three technical tracks:
                    No-Code (Make, n8n), Low-Code (OpenClaw, Hermes), or Full-Code
                    (Agno, Python). Students keep full ownership of everything they build.
                  </p>
                  <div className={s.stepsList}>
                    <div className={s.stepItem}>
                      <span>PHASE 01 · WEEKS 1 TO 2</span>
                      <strong>Foundation</strong>: models, pipelines, and AI ethics
                    </div>
                    <div className={s.stepItem}>
                      <span>PHASE 02 · WEEKS 3 TO 4</span>
                      <strong>Exploration</strong>: 12 healthcare and science examples
                    </div>
                    <div className={s.stepItem}>
                      <span>PHASE 03 · WEEKS 5 TO 8</span>
                      <strong>Build</strong>: architecture, prototype, mentor review
                    </div>
                    <div className={s.stepItem}>
                      <span>PHASE 04 · WEEKS 9 TO 10</span>
                      <strong>Showcase</strong>: demo, README, verified certificate
                    </div>
                  </div>
                  <span className={s.progCta}>
                    Open the curriculum <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </Link>
              </div>

              {/* Side column: School Programme + University Track */}
              <div className={s.progSide}>
                <Link href={`${EVENTO}/licei`} className={s.progCard}>
                  <div className={s.progMeta}>
                    <span className={`${s.progTag} ${s.progTagAccent}`}>Taranto &amp; province</span>
                    <span className={s.progTag}>Upper-secondary schools</span>
                  </div>
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <h3>
                      School programme:{" "}
                      <span lang="it" className="italic">
                        Biotecnologie e Intelligenza Artificiale
                      </span>
                    </h3>
                    <School className="w-5 h-5 text-[#00665F] shrink-0 mt-1" aria-hidden="true" />
                  </div>
                  <p>
                    School teams design a project in health, environment, or industry
                    with research and industry mentors. A committee of experts evaluates
                    every submission, and the {LICEI.progettiSulPalco} strongest teams
                    present on stage in Taranto.
                  </p>
                  <span className={s.progCta}>
                    View the school programme (IT) <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </Link>

                <Link href={`${EVENTO}/universita`} className={s.progCard}>
                  <div className={s.progMeta}>
                    <span className={s.progTag}>University students</span>
                    <span className={s.progTag}>Mentored research</span>
                  </div>
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <h3>University research track</h3>
                    <FlaskConical className="w-5 h-5 text-[#00665F] shrink-0 mt-1" aria-hidden="true" />
                  </div>
                  <p>
                    A free mentored research pathway for university students. The
                    strongest work receives editorial support towards submission to a
                    peer-reviewed scientific journal.
                  </p>
                  <span className={s.progCta}>
                    View the university track (IT) <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </Link>
              </div>

              {/* Full width: Expert Talks */}
              <div className={s.progFull}>
                <Link
                  href={talk ? talkPath(talk.slug) : `${EVENTO}/talk`}
                  className={s.progCard}
                >
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                    <div className="md:col-span-8">
                      <div className={s.progMeta}>
                        <span className={s.progTag}>Online seminars</span>
                        <span className={s.progTag}>Practitioners &amp; researchers</span>
                      </div>
                      <div className="flex items-center gap-2.5 mb-2">
                        <Video className="w-4 h-4 text-[#00665F]" aria-hidden="true" />
                        <h3 className="m-0">Talks with experts</h3>
                      </div>
                      <p className="m-0">
                        Short online sessions connecting students and teachers with
                        engineers, clinicians, and innovation leaders working on real
                        problems in energy, environment, biotechnology, and health.
                      </p>
                    </div>
                    <div className="md:col-span-4 md:text-right">
                      {talk ? (
                        <div className="p-4 bg-[#FAF7F0] border border-[#DDD6C8] rounded-[4px] text-left mb-3" lang="it">
                          <span className="font-mono text-[0.68rem] uppercase tracking-[0.07em] text-[#A33A20] block mb-1">
                            Next session
                          </span>
                          <strong className="block text-[0.9rem] text-[#171714] mb-1">
                            {talk.titolo}
                          </strong>
                          <span className="text-[0.8rem] text-[#525049]">
                            {talk.relatore.nome} · {talk.dataLabel}, {luogoTalk(talk).toLowerCase()}
                          </span>
                        </div>
                      ) : null}
                      <span className={s.progCta}>
                        Browse the talk series <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── Live Programme Counts (from Supabase when populated) ── */}
        {elenco.length >= 3 && (
          <section className={s.band} id="numbers">
            <div className={s.wrap}>
              <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
                <div>
                  <span className={s.sectionKicker}>Programme Ledger · Updated Hourly</span>
                  <h2 className={`${s.h2} mb-0`}>Participation across active tracks</h2>
                </div>
                <span className="font-mono text-[0.72rem] uppercase tracking-[0.07em] text-[#00665F]">
                  Aggregated totals only · No personal data
                </span>
              </div>
              <div className={s.liveNumbersGrid}>
                {elenco.map((x) => (
                  <div
                    key={x.etichetta}
                    className={`${s.liveNumberCard} ${x.largo ? s.liveNumberWide : ""}`}
                  >
                    <b>{x.valore.toLocaleString("en-US")}</b>
                    <span>{x.etichetta}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── Research Programmes, Publications & Ecosystem Support ── */}
        <section className={s.bandWhite} id="research">
          <div className={s.wrap}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-12 items-end">
              <div className="lg:col-span-7">
                <span className={s.sectionKicker}>Research &amp; Ecosystem</span>
                <h2 className={s.h2}>
                  Supporting researchers with transparent work and open tools
                </h2>
              </div>
              <div className="lg:col-span-5">
                <p className="text-[0.95rem] text-[#525049] leading-relaxed m-0">
                  Every research programme lists its real stage, what it does not do,
                  and what remains unestablished. We publish verifiable records rather
                  than promotional claims.
                </p>
              </div>
            </div>

            {/* Selected Research Programmes (first 3) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-12">
              {PROGRAMMES.slice(0, 3).map((p) => {
                const badge = STAGE_STYLE[p.stage];
                return (
                  <Link
                    key={p.slug}
                    href={`/programmes/${p.slug}`}
                    className="p-6 bg-[#FAF7F0] border border-[#DDD6C8] hover:border-[#00665F] rounded-[6px] flex flex-col transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="font-mono text-[0.68rem] uppercase tracking-[0.06em] text-[#6E6B62]">
                        {p.field}
                      </span>
                      <span
                        className="font-mono text-[0.68rem] font-medium px-2 py-0.5 rounded-[3px] shrink-0"
                        style={{ background: badge.bg, color: badge.color }}
                      >
                        {p.stage}
                      </span>
                    </div>
                    <h3 className="font-serif text-[1.25rem] font-medium text-[#171714] leading-snug mb-2.5">
                      {p.title}
                    </h3>
                    <p className="text-[0.88rem] text-[#525049] leading-relaxed flex-1 mb-4">
                      {p.summary}
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-[0.84rem] font-semibold text-[#00665F]">
                      Read case study <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </Link>
                );
              })}
            </div>

            {/* Peer-reviewed Publications Table */}
            <div className="border-t border-[#DDD6C8] pt-8 mb-10">
              <div className="flex flex-wrap items-baseline justify-between gap-4 mb-4">
                <h3 className="font-mono text-[0.74rem] uppercase tracking-[0.08em] text-[#A33A20] m-0">
                  Peer-Reviewed Record · Verifiable DOIs
                </h3>
                <Link
                  href="/people"
                  className="text-[0.85rem] font-semibold text-[#00665F] inline-flex items-center gap-1 hover:underline"
                >
                  Principal investigators <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
              <div className="border-t border-[#DDD6C8]">
                {PUBLICATIONS.map((pub) => (
                  <a
                    key={pub.doi}
                    href={pub.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={s.pubRow}
                  >
                    <span className={s.pubVenue}>
                      {pub.venue} ({pub.year})
                    </span>
                    <span className={s.pubTitle}>{pub.title}</span>
                    <span className={s.pubDoi}>
                      doi:{pub.doi}{" "}
                      <ArrowUpRight className="w-3.5 h-3.5 inline align-text-bottom" aria-hidden="true" />
                    </span>
                  </a>
                ))}
              </div>
            </div>

            {/* Ecosystem Tools Strip */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <Link
                href="/programmes"
                className="p-5 border border-[#DDD6C8] hover:border-[#00665F] rounded-[6px] flex items-start gap-3.5 transition-colors"
              >
                <BookOpen className="w-5 h-5 text-[#00665F] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <strong className="block text-[0.94rem] text-[#171714] mb-1">
                    All {PROGRAMMES.length} research programmes
                  </strong>
                  <span className="text-[0.84rem] text-[#525049]">
                    From published cohort studies to early prototypes and software artefacts.
                  </span>
                </div>
              </Link>
              <Link
                href="/navigator"
                className="p-5 border border-[#DDD6C8] hover:border-[#00665F] rounded-[6px] flex items-start gap-3.5 transition-colors"
              >
                <Compass className="w-5 h-5 text-[#00665F] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <strong className="block text-[0.94rem] text-[#171714] mb-1">
                    Grant and Funding Navigator
                  </strong>
                  <span className="text-[0.84rem] text-[#525049]">
                    Check eligibility across Italian, regional, and European funding schemes.
                  </span>
                </div>
              </Link>
              <Link
                href="/partner-with-us"
                className="p-5 border border-[#DDD6C8] hover:border-[#00665F] rounded-[6px] flex items-start gap-3.5 transition-colors"
              >
                <Users className="w-5 h-5 text-[#00665F] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <strong className="block text-[0.94rem] text-[#171714] mb-1">
                    Collaborate with the Foundation
                  </strong>
                  <span className="text-[0.84rem] text-[#525049]">
                    Research partnerships, mentorship, and ecosystem membership.
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* ── Documented Event Archive Highlight (Dark Obsidian Surface, #2EC4B6 Accent) ── */}
        <section className={s.archiveBand} id="evento">
          <div className={s.wrap}>
            <div className={s.archiveHeader}>
              <div>
                <span className={s.archiveKicker}>
                  Event Archive · 10 and 11 December 2026 · Taranto
                </span>
                <h2 className="font-serif text-[2rem] sm:text-[2.85rem] font-medium leading-[1.1] tracking-tight m-0">
                  <span lang="it">Vivere più a lungo</span>: sport and artificial intelligence
                </h2>
              </div>
              <p className={s.archiveLead}>
                Our December 2026 public event in Taranto brought ten finalist
                high-school teams onto the stage alongside athletes, clinicians, and
                scientists. Registrations are closed; the full two-day programme and
                speaker roster remain documented in the archive.
              </p>
            </div>

            <div className={s.archiveStats}>
              {STATS.map((x) => (
                <div key={x.label} className={s.archiveStat}>
                  <b>{x.num}</b>
                  <span>{ARCHIVE_STAT_LABEL_EN[x.label] ?? x.label}</span>
                </div>
              ))}
            </div>

            <div className={s.archiveDays}>
              {ARCHIVE_DAYS_EN.map((day) => {
                const rawSession = SESSIONS.find((item) => item.slug === day.slug);
                return (
                  <article key={day.slug} className={s.archiveDay}>
                    <span className={s.archiveDayTag}>{day.dateLabel}</span>
                    <h3>{day.title}</h3>
                    <p>{day.description}</p>
                    <div className={s.archiveDayMeta}>
                      {rawSession && (
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#2EC4B6]" aria-hidden="true" />
                          {formatHours(rawSession.orario)}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#2EC4B6]" aria-hidden="true" />
                        {day.venue}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="mt-10 pt-8 border-t border-[#2D2C27]">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-2">
                <div>
                  <h3 className="font-serif text-[1.45rem] font-medium m-0">
                    On stage in December 2026
                  </h3>
                  <p className="text-[0.9rem] text-[#B6B1A6] mt-1 mb-0">
                    Athletes, physicians, researchers, and public institutions who
                    joined the students in Taranto.
                  </p>
                </div>
                <Link href={EVENTO} className={s.archiveLinkBtn}>
                  <span>Read the event archive (IT)</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>

              <div className={s.speakersGrid}>
                <div className={s.speakerCard}>
                  <div className={s.speakerPhoto}>
                    <Image
                      src={MODERATRICE.img}
                      alt={MODERATRICE.nome}
                      fill
                      sizes="(max-width: 768px) 45vw, 180px"
                    />
                  </div>
                  <b className={s.speakerName}>{MODERATRICE.nome}</b>
                  <span className={s.speakerRole}>RAI journalist, Day 1 moderator</span>
                </div>

                {RELATORI_HOME.slice(0, VOLTI - 1).map((r) => (
                  <div key={r.id} className={s.speakerCard}>
                    <div className={s.speakerPhoto}>
                      <Image
                        src={r.img}
                        alt={r.nome}
                        fill
                        sizes="(max-width: 768px) 45vw, 180px"
                      />
                    </div>
                    <b className={s.speakerName}>{r.nome}</b>
                    <span className={s.speakerRole} lang="it">
                      {r.ruolo}
                    </span>
                  </div>
                ))}

                {altriVolti > 0 && (
                  <Link href={EVENTO} className={s.speakerCard}>
                    <div
                      className={s.speakerPhoto}
                      style={{
                        display: "grid",
                        placeItems: "center",
                        background: "#21201C",
                      }}
                    >
                      <span className="font-mono text-[1.75rem] text-[#2EC4B6]">
                        +{altriVolti}
                      </span>
                    </div>
                    <b className={s.speakerName}>Full speaker list</b>
                    <span className={s.speakerRole}>View all guests in the archive</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ── Institutional Vision & Chronology ── */}
        <section className={s.band} id="vision">
          <div className={s.wrap}>
            <div className={s.sectionGrid}>
              <div>
                <span className={s.sectionKicker}>About the Foundation</span>
                <h2 className={s.h2}>{COPIA.visionTitle}</h2>
                {COPIA.visionParagraphs.map((para) => (
                  <p key={para.slice(0, 28)} className={s.lead}>
                    {para}
                  </p>
                ))}
                <Link href="/about-us" className="btn-outline mt-2">
                  <span>About the Foundation</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="space-y-10">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {COPIA.commitments.map((c) => (
                    <div
                      key={c.title}
                      className="p-6 bg-white border border-[#DDD6C8] rounded-[6px]"
                    >
                      <span className="font-mono text-[0.72rem] text-[#A33A20] block mb-2">
                        {c.code}
                      </span>
                      <h3 className="font-serif text-[1.25rem] font-medium text-[#171714] mb-2">
                        {c.title}
                      </h3>
                      <p className="text-[0.88rem] text-[#525049] leading-relaxed m-0">
                        {c.text}
                      </p>
                    </div>
                  ))}
                </div>

                <div id="story">
                  <span className={s.sectionKicker}>Chronology · 2024 to 2026</span>
                  <h3 className="font-serif text-[1.6rem] font-medium text-[#171714] mb-4">
                    {COPIA.storyTitle}
                  </h3>
                  <ol className={s.timeline}>
                    {COPIA.timeline.map((m) => (
                      <li key={m.title} className={s.timelineItem}>
                        <span className={s.timelineWhen}>{m.when}</span>
                        <div>
                          <h3>{m.title}</h3>
                          <p>{m.text}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Get Involved & Partners ── */}
        <section className={s.bandWarm} id="get-involved">
          <div className={s.wrap}>
            <span className={s.sectionKicker}>Participation</span>
            <h2 className={s.h2}>How to take part</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-8">
              {[
                {
                  code: "01",
                  title: "Students",
                  body: "Enrol in the free 10-week Agentic AI course, join a school or university track, and build a working prototype you own.",
                  href: "/courses/agentic-ai",
                  cta: "Start the course",
                },
                {
                  code: "02",
                  title: "Schools and teachers",
                  body: "Explore the Taranto school programme materials, rules, and documentation for upper-secondary classes.",
                  href: `${EVENTO}/licei`,
                  cta: "School programme",
                },
                {
                  code: "03",
                  title: "Researchers and mentors",
                  body: "Mentor a student team, join an evaluation committee, give a talk, or collaborate on one of our research questions.",
                  href: "/programmes",
                  cta: "Research programmes",
                },
                {
                  code: "04",
                  title: "Partners and institutions",
                  body: "Support free student education, co-develop research, or join the Foundation ecosystem from Taranto and across Europe.",
                  href: "/partner-with-us",
                  cta: "Partner with us",
                },
              ].map((role) => (
                <div
                  key={role.title}
                  className="p-6 bg-white border border-[#DDD6C8] rounded-[6px] flex flex-col"
                >
                  <span className="font-mono text-[0.72rem] text-[#A33A20] mb-2">
                    {role.code}
                  </span>
                  <h3 className="font-serif text-[1.3rem] font-medium text-[#171714] mb-2.5">
                    {role.title}
                  </h3>
                  <p className="text-[0.9rem] text-[#525049] leading-relaxed flex-1 mb-5">
                    {role.body}
                  </p>
                  <Link
                    href={role.href}
                    className="inline-flex items-center gap-1.5 text-[0.86rem] font-semibold text-[#00665F] hover:text-[#004E48]"
                  >
                    <span>{role.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              ))}
            </div>

            {PARTNER_PUBBLICI.length > 0 && (
              <div className="mt-14 pt-10 border-t border-[#DDD6C8]">
                <span className={s.sectionKicker}>Event &amp; Institutional Partners</span>
                <div className={s.partnersGrid}>
                  {PARTNER_PUBBLICI.map((p) => (
                    <div key={p.id} className={s.partnerCard}>
                      <span className={s.partnerLogo}>
                        <Image src={p.img} alt={p.nome} fill sizes="44px" />
                      </span>
                      <div lang="it" className="min-w-0">
                        <b className="block text-[0.86rem] font-semibold text-[#171714] truncate">
                          {p.nome}
                        </b>
                        {p.ruolo && (
                          <span className="block text-[0.76rem] text-[#6E6B62] truncate">
                            {p.ruolo}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ── Articles & Dispatches ── */}
        <section className={s.bandWhite} id="news">
          <div className={s.wrap}>
            <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
              <div>
                <span className={s.sectionKicker}>Publications &amp; Notes</span>
                <h2 className={`${s.h2} mb-0`}>From the Foundation</h2>
              </div>
              <Link href="/articles" className="btn-outline">
                <span>All articles</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className={s.newsGrid}>
              {NEWS.map((n) => (
                <Link key={n.href} href={n.href} className={s.newsCard}>
                  <div className={s.newsImg}>
                    <Image
                      src={n.img}
                      alt={n.titolo}
                      fill
                      sizes="(max-width: 1024px) 100vw, 390px"
                    />
                  </div>
                  <div className={s.newsBody}>
                    <span className={s.newsDate}>{n.data}</span>
                    <h3>{n.titolo}</h3>
                    <p>{n.testo}</p>
                    <span className={s.progCta}>
                      Read article <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ── FAQ ── */}
        <FaqSection />

        {/* ── Closing Callout (English, cohesive) ── */}
        <section className="py-20 bg-[#171714] text-[#F3EEE3] border-t border-[#2D2C27]">
          <div className={s.wrap}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8">
                <span className="font-mono text-[0.72rem] uppercase tracking-[0.09em] text-[#2EC4B6] block mb-3">
                  Fondazione bioERGOtech ETS · Taranto
                </span>
                <h2 className="font-serif text-[2rem] sm:text-[2.75rem] font-medium text-[#F3EEE3] leading-[1.12] tracking-tight mb-4">
                  Start learning, or bring us a scientific question worth testing.
                </h2>
                <p className="text-[1rem] text-[#C8C3B8] max-w-2xl leading-relaxed m-0">
                  Our student programmes are free and open online. Researchers,
                  clinicians, and institutional partners can reach the Foundation
                  directly.
                </p>
              </div>
              <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
                <Link
                  href="/courses/agentic-ai"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-[4px] bg-[#2EC4B6] hover:bg-[#25afa2] text-[#171714] font-semibold text-[0.9rem] transition-colors"
                >
                  <span>Start the AI course</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-[4px] border border-[#F3EEE3]/40 hover:border-[#F3EEE3] text-[#F3EEE3] font-semibold text-[0.9rem] transition-colors"
                >
                  <span>Contact us</span>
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
