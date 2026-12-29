import { FaqSection } from "@/components/faq-section";
import { AudienceStage, type Audience } from "@/components/home/audience-stage";
import { HelixField } from "@/components/home/helix-field";
import { HeroFrame } from "@/components/home/hero-frame";
import { PhotoMarquee, Ticker, type Tile } from "@/components/home/marquee";
import { Milestones } from "@/components/home/milestones";
import { Reveal } from "@/components/home/reveal";
import { Trajectory } from "@/components/home/trajectory";
import { Display } from "@/components/site/display";
import { EditorialPage } from "@/components/site/editorial-page";
import { MotionToggle } from "@/components/site/motion-toggle";
import { NetworkMap } from "@/components/site/network-map";
import { Arrow, Guarantees, Index, Ledger, PHOTOS, SectionHead } from "@/components/site/parts";
import h from "@/components/home/home.module.css";
import s from "@/components/site/editorial.module.css";
import { GROWTH, LANDMARKS, MILESTONES, MISSION, PILLARS, PROOF, QUOTES, QUOTE_SOURCE, SURVEY_NOTE, TICKER } from "@/lib/home/copia";
import Link from "next/link";
import type { Metadata } from "next";

/*
 * The homepage. Within five seconds a student, a teacher, a parent, a
 * researcher or a company should know what the Foundation does, that it is
 * free for students, how far it reaches and how to take part. The words and
 * the figures live in lib/home/copia.ts, with their sources.
 */

const TITLE = "bioERGOtech Foundation: advancing the life sciences";
const IMAGE = "https://www.bioergotech.org/assets/images/og-foundation-2027.jpg";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: MISSION,
  alternates: { canonical: "/" },
  openGraph: {
    title: TITLE,
    description: MISSION,
    url: "https://www.bioergotech.org",
    images: [{ url: IMAGE, width: 1200, height: 630, alt: "Advancing the life sciences, starting with the next generation" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: MISSION, images: [IMAGE] },
};

const SCHOOLS = "/eventi/vivere-piu-a-lungo/licei";
const UNIVERSITY = "/eventi/vivere-piu-a-lungo/universita";

const AUDIENCES: Audience[] = [
  {
    id: "students",
    tab: "Students & families",
    title: "A first project in the life sciences, free from start to finish.",
    brings: "Time, ideas and teamwork on a real question.",
    receives: "Online lessons, mentors to turn to, and the chance to present on stage in December.",
    proof: { figure: "4.2/5", text: "average rating from the 84 students who answered our 2026 survey" },
    cta: { href: SCHOOLS, label: "High-school programme" },
    more: { href: UNIVERSITY, label: "I am at university" },
    photo: PHOTOS.hero,
    focus: "88% 50%",
  },
  {
    id: "schools",
    tab: "Schools & teachers",
    title: "A structured programme your classes can join together.",
    brings: "Their classes, and the teachers who know them best.",
    receives: "A free programme with lessons online, mentors for the teams and an independent evaluation.",
    proof: { figure: "4.6/5", text: "usefulness according to teachers, and 10 of 14 are ready to repeat it" },
    cta: { href: SCHOOLS, label: "Bring it to your school" },
    photo: PHOTOS.seats,
    focus: "60% 60%",
  },
  {
    id: "researchers",
    tab: "Researchers & universities",
    title: "Your research, in front of the people who may continue it.",
    brings: "Knowledge and method, as mentors, speakers or members of the Commission.",
    receives: "A concrete way to bring their research to young people.",
    proof: { figure: "82", text: "student projects delivered in 2026, by teams with mentors at their side" },
    cta: { href: "/join-us", label: "Offer your expertise" },
    photo: PHOTOS.press,
    focus: "62% 50%",
  },
  {
    id: "companies",
    tab: "Member companies",
    title: "Real questions from your field, for students to work on.",
    brings: "Support for the Foundation, expertise, and formative challenges from their own sector.",
    receives: "The choice of a field students work in, and the chance to propose projects and give lessons.",
    proof: { figure: "2", text: "first member companies since May 2026: Priver and Predict Healthcare" },
    cta: { href: "/partner-with-us", label: "Become a member company" },
    photo: PHOTOS.panel,
    focus: "56% 50%",
  },
];

const TOP_ROW: Tile[] = [
  { photo: PHOTOS.president, ratio: 1.5 },
  { photo: PHOTOS.panel, ratio: 1.25, focus: "55% 50%" },
  { photo: PHOTOS.keynote, ratio: 1, focus: "44% 50%" },
  { photo: PHOTOS.press, ratio: 1.5 },
  { photo: PHOTOS.bigScreen, ratio: 1.35, focus: "50% 50%" },
];

const BOTTOM_ROW: Tile[] = [
  { photo: PHOTOS.seats, ratio: 1.5 },
  { photo: PHOTOS.spotlight, ratio: 1.1, focus: "62% 50%" },
  { photo: PHOTOS.fireside, ratio: 1.5 },
  { photo: PHOTOS.hero, ratio: 1.5 },
];

export default function Home() {
  return (
    <EditorialPage>
      {/* ── Hero ── */}
      <header className={h.hero} id="home">
        <HelixField className={h.helix} />
        <div className={`${s.wrap} ${h.heroGrid}`}>
          <div>
            <p className={`${h.live} ${s.enter}`}>
              <span className={h.liveDot} aria-hidden="true" />
              Italy now · Europe 2027 to 2028
            </p>
            <Display as="h1" className={h.heroTitle} text="Advancing the *life sciences*, starting with the next generation." entrance />
            <p className={`${h.heroLead} ${s.enter}`}>{MISSION}</p>
            <div className={`${s.actions} ${h.heroActions} ${s.enter}`}>
              <Link href="/programmes" className={s.btn}>
                Explore programmes
                <Arrow />
              </Link>
              <Link href="/ambassadors" className={s.btnLine}>
                Become an Ambassador
              </Link>
            </div>
            <dl className={`${h.proofLine} ${s.enter}`}>
              {PROOF.map((x) => (
                <div key={x.label}>
                  <dt>{x.label}</dt>
                  <dd>{x.number}</dd>
                </div>
              ))}
            </dl>
          </div>
          <HeroFrame
            photos={[PHOTOS.hero, PHOTOS.fireside, PHOTOS.president, PHOTOS.panel]}
            focus={["80% 50%", "62% 50%", "56% 50%", "50% 50%"]}
          />
        </div>
      </header>

      {/* ── Results, and the places and organisations behind them ── */}
      <section aria-label="Results and milestones" id="impact">
        <Ticker items={TICKER} />
        <ul className={h.landmarks}>
          {LANDMARKS.map((l) => (
            <li key={l.name}>
              <strong>{l.name}</strong>
              <span>{l.role}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* ── 01 The mission ── */}
      <section className={s.band} id="mission">
        <div className={`${s.wrap} ${h.mission}`}>
          <div className={s.sticky}>
            <Index n="01">The mission</Index>
            <Display text="Students are the *first step*, not the only one." />
            <Reveal delay={0.15} className={h.missionText}>
              <p className={s.lead}>
                Supporting the life sciences starts with the young people who will shape them. Give a student a real
                question, a team and a researcher to turn to, and a subject on a timetable becomes a field they can see
                themselves in.
              </p>
              <p className={s.text}>
                It does not stop there. The Foundation connects students with schools, universities, research centres,
                member companies and institutions, in Italy today and in Europe next.
              </p>
            </Reveal>
          </div>
          <div>
            <Trajectory steps={GROWTH} />
            <Ledger items={PILLARS} numbered />
          </div>
        </div>
      </section>

      {/* ── 02 Who we serve ── */}
      <section className={s.bandSoft} id="get-involved">
        <div className={s.wrap}>
          <SectionHead n="02" label="Who we serve" title="Four groups, one *living ecosystem*.">
            <p className={s.lead}>Each one brings something the others need. Choose yours to see where you come in.</p>
          </SectionHead>
          <AudienceStage audiences={AUDIENCES} />
        </div>
      </section>

      {/* ── 03 National network ── */}
      <section className={s.bandDark} id="ambassadors">
        <div className={s.wrap}>
          <NetworkMap>
            <Index n="03">Ambassador Network 2027</Index>
            <Display text="An *Ambassador* in every Italian region." />
            <Reveal delay={0.15} className={h.missionText}>
              <p className={s.lead}>
                bioERGOtech is a national movement, not the project of a single city. In 2027 regional Ambassadors will
                connect local schools, universities and researchers with the Foundation, and prepare the first European
                chapters for 2027 to 2028.
              </p>
              <p className={s.text}>
                <Link href="/ambassadors" className={s.link}>
                  What an Ambassador does
                </Link>
              </p>
            </Reveal>
          </NetworkMap>
        </div>
      </section>

      {/* ── 04 2026 in motion ── */}
      <section className={s.band} id="story">
        <div className={s.wrap}>
          <SectionHead n="04" label="2026 in motion" title="2026, *on stage*.">
            <p className={s.lead}>
              On 10 December, ten finalist school teams presented their projects at the PalaMazzola. The next day, the
              Innovation Showcase brought startups, spin-offs and research centres to Teatro Fusco.
            </p>
          </SectionHead>
        </div>
        <div className={h.gallery}>
          <PhotoMarquee tiles={TOP_ROW} seconds={90} />
          <PhotoMarquee tiles={BOTTOM_ROW} seconds={80} reverse />
        </div>
        <div className={s.wrap}>
          <div className={h.galleryFoot}>
            <MotionToggle />
          </div>
          <Milestones items={MILESTONES} />
        </div>
      </section>

      {/* ── 05 Voices and guarantees ── */}
      <section className={s.bandSoft} id="voices">
        <div className={s.wrap}>
          <Index n="05">Voices &amp; guarantees</Index>
          <h2 className={h.srOnly}>What students told us</h2>
          <figure className={h.voices}>
            {QUOTES.map((q, i) => (
              <Display key={q} as="blockquote" text={`“${q}”`} className={`${h.quote} ${[h.quoteA, h.quoteB, h.quoteC][i]}`} />
            ))}
            <figcaption>
              {QUOTE_SOURCE} {SURVEY_NOTE}
            </figcaption>
          </figure>
          <div id="guarantees" className={h.guarantees}>
            <Display text="Four guarantees behind *every partnership*." className={s.h2Small} />
            <Guarantees />
          </div>
        </div>
      </section>

      <FaqSection />

      {/* ── Closing ── */}
      <section className={`${s.bandDark} ${h.closing}`} id="contact">
        <div className={s.wrap}>
          <Display text="Help the next generation find its place in the *life sciences*." className={h.closingTitle} />
          <div className={h.closingFoot}>
            <p className={s.lead}>
              Companies, institutions and people in every region make this work possible. For students, it stays free.
            </p>
            <div className={s.actions}>
              <Link href="/partner-with-us" className={s.btn}>
                Partner with us
                <Arrow />
              </Link>
              <Link href="/ambassadors" className={s.btnLine}>
                Become an Ambassador
              </Link>
            </div>
          </div>
        </div>
      </section>
    </EditorialPage>
  );
}
