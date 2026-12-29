import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { Reveal } from "@/components/home/reveal";
import { Figure, PageHero, PHOTOS } from "@/components/site/parts";
import s from "@/components/site/editorial.module.css";
import { PROGRAMMES, STAGE_STYLE } from "@/lib/programmes";
import { JsonLd, breadcrumbs } from "@/components/json-ld";
import Link from "next/link";
import type { Metadata } from "next";

const DESCRIPTION =
  "Free life-science programmes for high-school and university students, with mentors from research and industry, and the research programmes of the bioERGOtech Foundation.";

export const metadata: Metadata = {
  title: "Programmes",
  description: DESCRIPTION,
  alternates: { canonical: "/programmes" },
  openGraph: {
    title: "Programmes | bioERGOtech Foundation",
    description: DESCRIPTION,
    url: "https://www.bioergotech.org/programmes",
    images: [{ url: "https://www.bioergotech.org/assets/images/og-foundation-2027.jpg", width: 1200, height: 630, alt: "bioERGOtech Foundation" }],
  },
};

const EVENTO = "/eventi/vivere-piu-a-lungo";

const STUDENT_PROGRAMMES = [
  {
    href: `${EVENTO}/licei`,
    title: "High-school programme",
    who: "For the last three years of high school, through your school",
    text: "Teams build a project in biotechnology and the life sciences, with lessons online and mentors from research and industry. A Commission of experts evaluates every project, and the best are presented on stage in December.",
  },
  {
    href: `${EVENTO}/universita`,
    title: "University track",
    who: "For university students, who apply directly",
    text: "A research project with a mentor. The best one is supported towards submission to a peer-reviewed scientific journal.",
  },
  {
    href: "/courses/agentic-ai",
    title: "Online course: Agentic AI",
    who: "For any student, ten weeks, at your own pace",
    text: "How artificial intelligence can be a tool for science and health, from the first concepts to a working prototype. No prior experience is needed.",
  },
  {
    href: `${EVENTO}/talk`,
    title: "Talks with experts",
    who: "For the students and teachers of the programmes, some open to everyone",
    text: "Short online meetings with people who work every day on energy, environment, biotechnology and health.",
  },
  {
    href: EVENTO,
    title: "The December event",
    who: "For students, schools, families and the public",
    text: "The moment where the year comes together. In 2026, two days in December: the finalist teams on stage, then the Innovation Showcase.",
  },
];

export default function ProgrammesPage() {
  return (
    <div className={s.page}>
      <JsonLd data={breadcrumbs([{ name: "Programmes", path: "/programmes" }])} />
      <Navbar />
      <main>
        <PageHero
          eyebrow="Programmes"
          title="Learn the life sciences by working in them"
          lead="Students work in teams on real projects, alongside researchers and companies. Every programme for students is free."
          photo={PHOTOS.keynote}
        >
          <a href="#students" className={s.btn}>
            Programmes for students
          </a>
          <a href="#research" className={s.btnLine}>
            Research programmes
          </a>
        </PageHero>

        <section className={s.band} id="students">
          <div className={s.wrap}>
            <div className={s.split}>
              <h2 className={s.h2}>For students, always free</h2>
              <p className={s.lead}>
                Each programme can be followed on its own. The pages for schools, students and families are in Italian.
              </p>
            </div>
            <ul className={s.rows}>
              {STUDENT_PROGRAMMES.map((p) => (
                <li key={p.href}>
                  <Link href={p.href} className={s.row}>
                    <div>
                      <h3>{p.title}</h3>
                      <p className={s.small}>{p.who}</p>
                    </div>
                    <p>{p.text}</p>
                    <span className={s.link}>Learn more</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className={s.gallery}>
              <Figure photo={PHOTOS.spotlight} sizes="(max-width: 860px) 100vw, 400px" className={s.galleryThird} />
              <Figure photo={PHOTOS.bigScreen} sizes="(max-width: 860px) 100vw, 400px" className={s.galleryThird} />
              <Figure photo={PHOTOS.fireside} sizes="(max-width: 860px) 100vw, 400px" className={s.galleryThird} />
            </div>
          </div>
        </section>

        <section className={s.bandSoft} id="research">
          <div className={s.wrap}>
            <Reveal className={s.split}>
              <h2 className={s.h2}>Research programmes</h2>
              <div>
                <p className={s.lead}>
                  Each one starts from a problem somebody already had. Each page says what exists, what it does not do,
                  and what has not been established, because a reader cannot tell those apart from the outside.
                </p>
                <p className={s.text}>
                  The stage label is the real one. One programme is published, one is waiting on a regional approval and
                  is not in use in care, and one has nothing built yet.
                </p>
              </div>
            </Reveal>
            <ul className={s.rows}>
              {PROGRAMMES.map((p) => {
                const badge = STAGE_STYLE[p.stage];
                return (
                  <li key={p.slug}>
                    <Link href={`/programmes/${p.slug}`} className={s.row}>
                      <div>
                        <h3>{p.title}</h3>
                        <p className={s.small}>{p.field}</p>
                      </div>
                      <p>{p.summary}</p>
                      <span className={s.stage} style={{ background: badge.bg, color: badge.color }}>
                        {p.stage}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section className={s.bandSlate} id="contact">
          <div className={`${s.wrap} ${s.split}`}>
            <h2 className={s.h2}>Bringing us a problem</h2>
            <div>
              <p className={s.lead}>
                Every research programme began with somebody who owned the problem and could not solve it. If that is
                you, the useful first message is the question itself rather than a proposal.
              </p>
              <div className={s.actions}>
                <Link href="/contact" className={s.btn}>
                  Start a conversation
                </Link>
                <Link href="/agents" className={s.btnLine}>
                  See the software we have built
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
