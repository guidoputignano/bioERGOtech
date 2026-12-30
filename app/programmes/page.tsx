import { EditorialPage } from "@/components/site/editorial-page";
import { Closing, SplitHero, Stats } from "@/components/site/inner";
import { Index, PHOTOS } from "@/components/site/parts";
import { ProgrammeSelector, type StudentProgramme } from "@/components/site/programme-selector";
import { Rise } from "@/components/site/rise";
import { SchoolNote } from "@/components/site/school-note";
import s from "@/components/site/editorial.module.css";
import i from "@/components/site/inner.module.css";
import { PHASES, TRACKS } from "@/app/courses/course-data";
import { PROGRAMMES, STAGE_STYLE } from "@/lib/programmes";
import { EDITION_2026, SITE } from "@/lib/home/copia";
import { JsonLd, breadcrumbs } from "@/components/json-ld";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

const DESCRIPTION =
  "The free Agentic AI High School Innovation Program, more programmes for students, and the Foundation's research.";

export const metadata: Metadata = {
  title: "Programmes",
  description: DESCRIPTION,
  alternates: { canonical: "/programmes" },
  openGraph: {
    title: "Programmes | bioERGOtech Foundation",
    description: DESCRIPTION,
    url: "https://www.bioergotech.org/programmes",
    images: [SITE.ogImage],
  },
};

const EVENTO = "/eventi/vivere-piu-a-lungo";

/** What the flagship is, at a glance. */
const GLANCE = ["100% free", "10 weeks", "4 phases", "3 tracks"];

/** One line for each phase and track of the course: names, weeks and tools come from app/courses/course-data.ts. */
const PHASE_LINES: Record<number, string> = {
  1: "How AI agents and language models work, live demos and ethics.",
  2: "Worked examples, your track and a Project Idea Brief.",
  3: "Design, build and test your prototype, with an ethics review.",
  4: "Final submission, next steps and your certificate.",
};

const TRACK_LINES: Record<string, string> = {
  A: "No coding background",
  B: "Comfortable with setup and configuration",
  C: "Confident with Python, or eager to learn it",
};

const RESULTS = EDITION_2026.map((x) => ({
  value: String(x.count),
  label: x.count === 10 ? "finalist teams on stage, 10 December 2026" : x.label,
}));

const STUDENT_PROGRAMMES: StudentProgramme[] = [
  {
    id: "university",
    tab: "University",
    who: "Apply directly",
    text: "Research with a mentor. The best project is supported towards journal submission.",
    cta: { href: `${EVENTO}/universita`, label: "Explore the university track" },
    photo: PHOTOS.mentoring,
    focus: "40% 60%",
  },
  {
    id: "online-course",
    tab: "Online Course",
    who: "10 weeks, self-paced",
    text: "The Agentic AI lessons at your own pace, from basics to working prototype.",
    cta: { href: "/courses/agentic-ai", label: "Start the course" },
    photo: PHOTOS.keynote,
    focus: "50% 35%",
  },
  {
    id: "talks",
    tab: "Talks with Experts",
    who: "Students and teachers, some public",
    text: "Short online talks on energy, environment, biotechnology and health.",
    cta: { href: `${EVENTO}/talk`, label: "See the talks" },
    photo: PHOTOS.fireside,
    focus: "50% 70%",
  },
  {
    id: "december-showcase",
    tab: "December Showcase",
    who: "Students, schools, families, public",
    text: "Two days closing the year: finalists on stage, then the Innovation Showcase.",
    cta: { href: EVENTO, label: "See the event" },
    photo: PHOTOS.panel,
    focus: "50% 70%",
  },
];

/** One line per research programme, for these cards only. The full summary is on each page (lib/programmes.ts). */
const RESEARCH_LINES: Record<string, string> = {
  "cancer-risk-after-inflammatory-disease": "356,022 patients, five years of Italian records: which cancers, how much, when.",
  "which-subgroups-carry-which-risk": "Genes, lifestyle and income read together. Population level only, never individual risk.",
  "evidence-brief-for-a-tumour-board": "One-page guideline brief for tumour boards. Awaiting approval, not used in care.",
  "the-interval-between-visits": "What to capture between rheumatology visits. Interface prototype only.",
  "hospital-medicines-spending": "Shows where hospital medicines spending leaks. Prototype, management analytics only.",
  "cohorts-too-small-to-analyse": "What tiny rare-disease cohorts can reveal. In progress, no results yet.",
};

export default function ProgrammesPage() {
  return (
    <EditorialPage>
      <JsonLd data={breadcrumbs([{ name: "Programmes", path: "/programmes" }])} />
      <SplitHero
        dark
        eyebrow="Featured programme for high school students"
        title="Agentic AI High School Innovation Program"
        lead="A free, ten-week programme in AI agents and biotechnology. Choose one of three tracks and build a working prototype."
        photo={PHOTOS.courtyard}
        focus="50% 60%"
      >
        <Link href="/auth/sign-up" className={s.btn}>
          Register for free
        </Link>
        <a href="#agentic-ai" className={s.btnLine}>
          Explore curriculum
        </a>
      </SplitHero>

      {/* ── The flagship ── */}
      <section className={s.band} id="agentic-ai">
        <div className={s.wrap}>
          <div className={i.flagship}>
            <div>
              <Index>Flagship programme for students</Index>
              <h2 className={s.h2}>Agentic AI High School Innovation Program</h2>
              <p className={`${s.lead} ${i.under}`}>
                Go from understanding AI agents to building and demonstrating a working prototype, on a real problem in
                health, science or another field you care about.
              </p>
              <ul className={`${i.chips} ${i.glance}`} aria-label="At a glance">
                {GLANCE.map((x) => (
                  <li key={x} className={i.chip}>
                    {x}
                  </li>
                ))}
              </ul>
              <h3 className={i.forWhom}>Who it is for</h3>
              <p className={s.text}>
                High school students who want to build, not only watch. No coding experience required.
              </p>
              <div className={s.actions}>
                <Link href="/auth/sign-up" className={s.btn}>
                  Register for free
                </Link>
                <Link href="/courses/agentic-ai" className={s.btnLine}>
                  Explore curriculum
                </Link>
              </div>
              <SchoolNote />
            </div>
            <div className={i.flagshipPhoto}>
              <Image
                src={PHOTOS.auditorium.src}
                alt={PHOTOS.auditorium.alt}
                fill
                sizes="(max-width: 960px) 100vw, 620px"
                style={{ objectPosition: "38% 70%" }}
              />
            </div>
          </div>

          <h3 className={`${s.h2Small} ${i.flagshipTitle}`}>Four phases, ten weeks.</h3>
          {/* Each phase is as wide as the weeks it takes. */}
          <Rise as="ol" className={i.phases}>
            {PHASES.map((p) => (
              <li key={p.phase} className={i.phase}>
                <span className={i.phaseWeeks}>{p.weeks}</span>
                <h4 className={i.big}>
                  {p.phase}. {p.name}
                </h4>
                <p>{PHASE_LINES[p.phase]}</p>
              </li>
            ))}
          </Rise>

          <h3 className={`${s.h2Small} ${i.flagshipTitle}`}>Three tracks. Choose the one that suits you.</h3>
          <Rise className={i.tracks}>
            {TRACKS.map((x) => (
              <li key={x.id}>
                <b aria-hidden="true">{x.id}</b>
                <div>
                  <h4 className={i.big}>
                    <span className={i.srOnly}>Track {x.id}: </span>
                    {x.name}
                  </h4>
                  <p>{TRACK_LINES[x.id]}</p>
                  <p className={i.tools}>{x.tools}</p>
                </div>
              </li>
            ))}
          </Rise>
        </div>
      </section>

      <section className={`${s.bandDark} ${i.edition}`} aria-labelledby="edition-title">
        <div className={s.wrap}>
          <div className={i.editionTop}>
            <h2 className={s.h2Small} id="edition-title">
              2026 school edition
            </h2>
            <Link href={`${EVENTO}/licei`} className={s.link}>
              Bring it to your school
            </Link>
          </div>
          <Stats items={RESULTS} className={i.editionStats} />
        </div>
      </section>

      {/* ── The other programmes ── */}
      <section className={s.band} id="students">
        <div className={s.wrap}>
          <div className={i.head}>
            <h2 className={s.h2}>More ways to take part.</h2>
            <p>For university students, self-paced learners and the wider community. Some pages are in Italian.</p>
          </div>
          <ProgrammeSelector items={STUDENT_PROGRAMMES} />
        </div>
      </section>

      <section className={`${s.band} ${i.mint}`} id="research">
        <div className={s.wrap}>
          <div className={i.head}>
            <h2 className={s.h2}>Research, labelled with its real stage.</h2>
            <p>Each page states what exists, its limits and what remains unproven.</p>
          </div>
          <Rise className={i.studies}>
            {PROGRAMMES.map((p) => {
              const badge = STAGE_STYLE[p.stage];
              return (
                <li key={p.slug}>
                  <Link href={`/programmes/${p.slug}`} className={i.study}>
                    <span className={i.chip} style={{ background: badge.bg, color: badge.color }}>
                      {p.stage}
                    </span>
                    <h3>{p.title}</h3>
                    <p>{RESEARCH_LINES[p.slug] ?? p.summary}</p>
                  </Link>
                </li>
              );
            })}
          </Rise>
        </div>
      </section>

      <Closing id="contact" title="Bring us a problem worth solving." photo={PHOTOS.spotlight} focus="60% 30%">
        <p className={s.lead}>Start with the question itself. No proposal needed.</p>
        <div className={s.actions}>
          <Link href="/contact" className={s.btn}>
            Start a conversation
          </Link>
          <Link href="/agents" className={s.btnLine}>
            See our software
          </Link>
        </div>
      </Closing>
    </EditorialPage>
  );
}
