import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { Reveal } from "@/components/home/reveal";
import { PageHero, PHOTOS, Timeline } from "@/components/site/parts";
import s from "@/components/site/editorial.module.css";
import { PUBLICATIONS } from "@/lib/publications";
import { TEAM, ADVISORS, type Member } from "@/lib/team";
import { COPIA_ABOUT } from "@/lib/home/copia";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: COPIA_ABOUT.metaTitle },
  description: COPIA_ABOUT.metaDescription,
  alternates: { canonical: "/about-us" },
};

const VALUES = [
  { title: "Servant Ambition", desc: "We pursue breakthroughs to serve humanity, matching our ambition with humility." },
  { title: "Intelligent Agency", desc: "We act with autonomy and responsibility to solve problems and seize opportunities." },
  { title: "Sustainable Impact", desc: "We build solutions that are both scientifically sound and economically viable." },
  { title: "Generous Excellence", desc: "We share knowledge freely while demanding the highest standards from ourselves." },
  { title: "Proximity to Genius", desc: "We bring together exceptional people to spark breakthrough discoveries." },
  { title: "Adaptive Resilience", desc: "We reframe every setback as a redirection toward a better solution." },
];

const COMMUNITY = [
  { title: "Our partners", desc: "Schools, universities, hospitals and companies that mentor students and evaluate their projects." },
  { title: "Our supporters", desc: "Advisory board members, industry mentors, institutional endorsers, and key community voices." },
  { title: "Our donors", desc: "Founding donors, institutional funders, and individual contributors who fuel our mission." },
];

function People({ list }: { list: Member[] }) {
  return (
    <ul className={s.people}>
      {list.map((p) => (
        <li key={p.name} className={s.person}>
          <div className={s.personPhoto}>
            <Image src={p.img} alt={`${p.name}, ${p.role}`} fill sizes="(max-width: 620px) 45vw, (max-width: 1080px) 30vw, 290px" />
          </div>
          <h4>{p.name}</h4>
          <b>{p.role}</b>
          <p>{p.desc}</p>
          {p.href && (
            <Link href={p.href} className={`${s.link} ${s.small}`}>
              Research and publications
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function AboutUs() {
  return (
    <div className={s.page}>
      <Navbar />
      <main>
        <PageHero eyebrow="Our mission" title={COPIA_ABOUT.heroTitle} lead={COPIA_ABOUT.heroIntro} photo={PHOTOS.press} />

        <section className={s.band} id="mission">
          <Reveal className={`${s.wrap} ${s.split}`}>
            <h2 className={s.h2}>{COPIA_ABOUT.statement}</h2>
            <div>
              <p className={s.lead}>{COPIA_ABOUT.narrative[0]}</p>
              {COPIA_ABOUT.narrative.slice(1).map((p) => (
                <p key={p.slice(0, 24)} className={s.text}>
                  {p}
                </p>
              ))}
            </div>
          </Reveal>
        </section>

        <section className={s.bandDark} id="how-we-work">
          <div className={s.wrap}>
            <h2 className={s.h2}>How we work</h2>
            <ul className={s.columns}>
              {COPIA_ABOUT.howWeWork.map((b, i) => (
                <Reveal key={b.title} as="li" ritardo={i * 70} className={s.column}>
                  <h3 className={s.h3}>{b.title}</h3>
                  <p>{b.text}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        <section className={s.band} id="story">
          <div className={s.wrap}>
            <h2 className={s.h2} style={{ marginBottom: 48 }}>
              Our journey, 2024 to 2027
            </h2>
            <Timeline />
          </div>
        </section>

        {/* The founder's own words, as published: a quote is not rewritten. */}
        <section className={s.bandSoft} id="founder">
          <div className={s.wrap}>
            <figure className={s.statement}>
              <Image
                src="/assets/images/About-us/Guido-Putignano.webp"
                width={400}
                height={400}
                sizes="200px"
                className={s.statementPhoto}
                alt="Guido Putignano"
              />
              <div>
                <blockquote>
                  &ldquo;We founded bioERGOtech because we saw too many life-saving innovations trapped between the lab
                  bench and the patient bedside. Our mission is not to make research incrementally better. It is to make
                  it fundamentally smarter, so that breakthroughs reach the people who need them most.&rdquo;
                </blockquote>
                <figcaption>
                  <strong style={{ color: "var(--ink)" }}>Guido Putignano</strong>
                  <br />
                  President and Founder, bioERGOtech Foundation
                </figcaption>
              </div>
            </figure>
          </div>
        </section>

        {/* A journal name is checkable; a counter describing our own size is not. */}
        <section className={s.band} id="record">
          <div className={s.wrap}>
            <div className={s.split}>
              <h2 className={s.h2}>Our research, published</h2>
              <div>
                <p className={s.lead}>
                  The Foundation also carries out its own research, with clinicians and scientists, from oncology and
                  rheumatology to rare disease. Each programme states its stage and its limits.
                </p>
                <p className={s.text}>
                  <Link href="/programmes#research" className={s.link}>
                    See the research programmes
                  </Link>
                </p>
              </div>
            </div>
            <ul className={`${s.columns} ${s.columnsThree}`}>
              {PUBLICATIONS.map((pub) => (
                <li key={pub.doi} className={`${s.column} ${s.columnPlain}`}>
                  <h3 className={s.h3}>
                    {pub.venue}, {pub.year}
                  </h3>
                  <p>{pub.title}</p>
                  <div className={s.columnFoot}>
                    <a href={pub.href} target="_blank" rel="noopener noreferrer" className={s.link}>
                      doi:{pub.doi}
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={s.bandSoft} id="values">
          <div className={s.wrap}>
            <h2 className={s.h2}>Our six core values</h2>
            <ul className={`${s.columns} ${s.columnsThree}`}>
              {VALUES.map((v) => (
                <li key={v.title} className={`${s.column} ${s.columnPlain}`}>
                  <h3 className={s.h3}>{v.title}</h3>
                  <p>{v.desc}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={s.band} id="team">
          <div className={s.wrap}>
            <h2 className={s.h2}>Who we are</h2>
            <h3 className={s.h3} style={{ marginTop: 56, fontSize: "1.3rem" }}>
              Leadership and team
            </h3>
            <People list={TEAM} />
            <h3 className={s.h3} style={{ marginTop: 88, fontSize: "1.3rem" }}>
              Advisory Board
            </h3>
            <People list={ADVISORS} />
            <ul className={`${s.columns} ${s.columnsThree}`} style={{ marginTop: 96 }}>
              {COMMUNITY.map((c) => (
                <li key={c.title} className={`${s.column} ${s.columnPlain}`}>
                  <h3 className={s.h3}>{c.title}</h3>
                  <p>{c.desc}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={s.bandSlate} id="get-involved">
          <div className={`${s.wrap} ${s.split}`}>
            <h2 className={s.h2}>Take part in what comes next</h2>
            <div>
              <p className={s.lead}>
                Whether you are a student, a teacher, a researcher or a company, there is a clear way to take part.
              </p>
              <div className={s.actions}>
                <Link href="/join-us" className={s.btn}>
                  Get involved
                </Link>
                <Link href="/ambassadors" className={s.btnLine}>
                  Become an Ambassador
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
