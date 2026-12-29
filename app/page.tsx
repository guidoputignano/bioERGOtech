import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { FaqSection } from "@/components/faq-section";
import { Reveal } from "@/components/home/reveal";
import { ItalyMap, MACRO_CLASS } from "@/components/site/italy-map";
import { Figure, Guarantees, PHOTOS, Timeline } from "@/components/site/parts";
import s from "@/components/site/editorial.module.css";
import { IMPACT, IMPACT_NOTE, MISSION, PILLARS, QUOTES, QUOTE_SOURCE } from "@/lib/home/copia";
import { MACRO_REGIONS, regionsOf } from "@/lib/italy-regions";
import Image from "next/image";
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

const AUDIENCES = [
  {
    title: "Students and families",
    text: "Work in a team on a life-science project, with researchers at your side. Free, from the first lesson to the December stage.",
    links: [
      { href: SCHOOLS, label: "High-school programme" },
      { href: UNIVERSITY, label: "University track" },
    ],
  },
  {
    title: "Schools and teachers",
    text: "A structured, free programme, planned around the school calendar. Teachers rated its usefulness 4.6 out of 5, and 10 of 14 are ready to repeat it.",
    links: [{ href: SCHOOLS, label: "Bring it to your school" }],
  },
  {
    title: "Researchers and universities",
    text: "Bring research directly to young people, as a mentor, a speaker or a member of the evaluation Commission.",
    links: [{ href: "/join-us", label: "Offer your expertise" }],
  },
  {
    title: "Member companies",
    text: "Support the Foundation and propose formative challenges from your own field in the life sciences.",
    links: [{ href: "/partner-with-us", label: "Become a member company" }],
  },
];

export default function Home() {
  return (
    <div className={s.page}>
      <Navbar />

      <main>
        {/* ── Hero ── */}
        <header className={s.hero} id="home">
          <Image src={PHOTOS.hero.src} alt="" fill priority sizes="100vw" className={s.heroImage} />
          <div className={`${s.wrap} ${s.heroInner}`}>
            <p className={s.eyebrow}>Life science foundation · Italy &amp; Europe</p>
            <h1 className={s.heroTitle}>Advancing the life sciences, starting with the next generation.</h1>
            <p className={s.heroLead}>{MISSION}</p>
            <div className={s.actions}>
              <Link href="/programmes" className={s.btn}>
                Explore programmes
              </Link>
              <Link href="/ambassadors" className={s.btnLine}>
                Become an Ambassador
              </Link>
            </div>
          </div>
          <p className={s.heroCaption}>{PHOTOS.hero.caption}</p>
        </header>

        {/* ── Impact and 2027 ambition ── */}
        <section aria-label="Our impact and our 2027 target" id="impact">
          <div className={s.wrap}>
            <dl className={s.impact}>
              {IMPACT.map((x) => (
                <div key={x.label} className={s.impactItem}>
                  <dt>{x.label}</dt>
                  <dd className={s.impactNumber}>{x.number}</dd>
                  <dd className={s.impactDetail}>{x.detail}</dd>
                </div>
              ))}
            </dl>
            <p className={`${s.small} ${s.impactNote}`}>{IMPACT_NOTE}</p>
          </div>
        </section>

        {/* ── Mission and four pillars ── */}
        <section className={s.bandSoft} id="mission">
          <div className={s.wrap}>
            <Reveal className={s.split}>
              <h2 className={s.h2}>Students are the first step</h2>
              <div>
                <p className={s.lead}>
                  Supporting the life sciences starts with the young people who will shape them. Give a student a real
                  question, a team and a researcher to turn to, and a subject on a timetable becomes a field they can
                  see themselves in.
                </p>
                <p className={s.text}>
                  It does not stop there. The Foundation connects students with schools, universities, research centres,
                  member companies and institutions, so that what begins in a classroom can continue across the whole
                  life-science community.
                </p>
              </div>
            </Reveal>
            <ul className={s.columns}>
              {PILLARS.map((p, i) => (
                <Reveal key={p.title} as="li" ritardo={i * 70} className={s.column}>
                  <h3 className={s.h3}>{p.title}</h3>
                  <p>{p.text}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Who we serve ── */}
        <section className={s.band} id="get-involved">
          <div className={s.wrap}>
            <h2 className={`${s.h2} ${s.h2Wide}`}>Where do you come in?</h2>
            <ul className={s.audiences}>
              {AUDIENCES.map((a) => (
                <li key={a.title} className={s.audience}>
                  <h3>{a.title}</h3>
                  <p>{a.text}</p>
                  <div className={s.columnFoot}>
                    {a.links.map((l) => (
                      <Link key={l.label} href={l.href} className={s.link}>
                        {l.label}
                      </Link>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Ambassador Network ── */}
        <section className={s.bandDark} id="ambassadors">
          <div className={`${s.wrap} ${s.mapSplit}`}>
            <Reveal>
              <p className={s.eyebrow}>Ambassador Network 2027</p>
              <h2 className={s.h2}>An Ambassador in every Italian region</h2>
              <p className={s.lead} style={{ marginTop: 24 }}>
                bioERGOtech is a national movement, not the project of a single city. In 2027 regional Ambassadors will
                connect local schools, universities and researchers with the Foundation, to grow from 2,800 to 20,000
                students and prepare the first European chapters.
              </p>
              <ul className={s.legend} aria-label="Regions by area">
                {MACRO_REGIONS.map((m) => (
                  <li key={m}>
                    <span className={`${s.swatch} ${MACRO_CLASS[m]}`} aria-hidden="true" />
                    {m}
                    <span>{regionsOf(m).length} regions</span>
                  </li>
                ))}
              </ul>
              <div className={s.actions}>
                <Link href="/ambassadors" className={s.btn}>
                  Join the Ambassador Network
                </Link>
              </div>
            </Reveal>
            <ItalyMap
              places
              label="Map of Italy's 20 regions in five areas: North-West, North-East, Centre, South and Islands. Two places are marked: Taranto, where the Foundation was established, and Rome, where it was launched."
            />
          </div>
        </section>

        {/* ── 2026 in focus and the journey ── */}
        <section className={s.band} id="story">
          <div className={s.wrap}>
            <Reveal className={s.split}>
              <h2 className={s.h2}>2026, on stage</h2>
              <div>
                <p className={s.lead}>
                  On 10 December, at <span lang="it">Vivere più a lungo</span>, ten finalist school teams presented their
                  projects in front of a full arena. The next day, the Innovation Showcase brought startups, spin-offs
                  and research centres to the theatre.
                </p>
              </div>
            </Reveal>
            <div className={s.gallery}>
              <Figure photo={PHOTOS.president} sizes="(max-width: 860px) 100vw, 820px" className={s.galleryLead} />
              <div className={s.gallerySide}>
                <Figure photo={PHOTOS.panel} sizes="(max-width: 860px) 100vw, 400px" />
                <Figure photo={PHOTOS.press} sizes="(max-width: 860px) 100vw, 400px" />
              </div>
              <Figure photo={PHOTOS.fireside} sizes="(max-width: 860px) 100vw, 400px" className={s.galleryThird} />
              <Figure photo={PHOTOS.keynote} sizes="(max-width: 860px) 100vw, 400px" className={s.galleryThird} />
              <Figure photo={PHOTOS.bigScreen} sizes="(max-width: 860px) 100vw, 400px" className={s.galleryThird} />
            </div>
            <h2 className={s.h2} style={{ margin: "104px 0 44px" }}>
              Our journey, 2024 to 2027
            </h2>
            <Timeline />
          </div>
        </section>

        {/* ── Voices ── */}
        <section className={s.bandSoft} id="voices">
          <div className={s.wrap}>
            <h2 className={s.h2}>What students told us</h2>
            <div className={s.quotes}>
              {QUOTES.map((q, i) => (
                <Reveal key={q} ritardo={i * 80} style={{ display: "grid" }}>
                  <figure className={s.quote}>
                    <blockquote>&ldquo;{q}&rdquo;</blockquote>
                    <figcaption>{QUOTE_SOURCE}</figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <FaqSection />

        {/* ── Guarantees and closing ── */}
        <section className={s.bandSlate} id="guarantees">
          <div className={s.wrap}>
            <Reveal className={s.split}>
              <h2 className={s.h2}>Four guarantees behind every partnership</h2>
              <div>
                <p className={s.lead}>
                  Companies and institutions make this work possible. These rules keep it independent, and they are the
                  same for everyone.
                </p>
                <div className={s.actions}>
                  <Link href="/partner-with-us" className={s.btn}>
                    Partner with us
                  </Link>
                  <Link href="/ambassadors" className={s.btnLine}>
                    Become an Ambassador
                  </Link>
                </div>
              </div>
            </Reveal>
            <Guarantees />
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
