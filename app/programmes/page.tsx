import { EditorialPage } from "@/components/site/editorial-page";
import { Closing, SplitHero, Stats } from "@/components/site/inner";
import { PHOTOS } from "@/components/site/parts";
import { ProgrammeSelector, type StudentProgramme } from "@/components/site/programme-selector";
import { Rise } from "@/components/site/rise";
import s from "@/components/site/editorial.module.css";
import i from "@/components/site/inner.module.css";
import { PROGRAMMES, STAGE_STYLE } from "@/lib/programmes";
import { SITE } from "@/lib/home/copia";
import { JsonLd, breadcrumbs } from "@/components/json-ld";
import Link from "next/link";
import type { Metadata } from "next";

const DESCRIPTION = "Free life-science programmes for students, and the Foundation's research programmes.";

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

const RESULTS = [
  { value: "2,800+", label: "students reached" },
  { value: "82", label: "projects delivered in 2026" },
  { value: "100%", label: "free" },
];

const STUDENT_PROGRAMMES: StudentProgramme[] = [
  {
    id: "high-schools",
    tab: "High Schools",
    who: "Last three years, via school",
    text: "Build a team project with online lessons and mentors. Experts evaluate it.",
    cta: { href: `${EVENTO}/licei`, label: "Bring it to your school" },
    photo: PHOTOS.seats,
  },
  {
    id: "university",
    tab: "University",
    who: "Apply directly",
    text: "Research with a mentor. The best project is supported towards journal submission.",
    cta: { href: `${EVENTO}/universita`, label: "Explore the university track" },
    photo: PHOTOS.spotlight,
    focus: "50% 40%",
  },
  {
    id: "online-course",
    tab: "Online Course",
    who: "10 weeks, self-paced",
    text: "Agentic AI for science and health, from basics to working prototype.",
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
        eyebrow="Programmes and research"
        title="Learn the life sciences by *doing them*."
        lead="Team projects in biotechnology, guided by active researchers. Free for every student."
        photo={PHOTOS.hero}
        focus="72% 50%"
        after={<Stats items={RESULTS} />}
      >
        <a href="#students" className={s.btn}>
          Programmes for students
        </a>
        <a href="#research" className={s.btnLine}>
          Research
        </a>
      </SplitHero>

      <section className={s.band} id="students">
        <div className={s.wrap}>
          <div className={i.head}>
            <h2 className={s.h2}>Five free ways to take part.</h2>
            <p>Choose one or combine them. Pages for schools and families are in Italian.</p>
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

      <Closing id="contact" title="Bring us a problem worth solving." photo={PHOTOS.keynote} focus="60% 30%">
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
