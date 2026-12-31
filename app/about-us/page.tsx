import { Compass, FlaskConical, HeartHandshake, Leaf, Microscope, Mic, Orbit, Route, Share2, Users } from "lucide-react";
import { Milestones, type Milestone } from "@/components/home/milestones";
import { EditorialPage } from "@/components/site/editorial-page";
import { Closing, SplitHero } from "@/components/site/inner";
import { PHOTOS } from "@/components/site/parts";
import { Rise } from "@/components/site/rise";
import { TeamWall } from "@/components/site/team-wall";
import s from "@/components/site/editorial.module.css";
import i from "@/components/site/inner.module.css";
import { PUBLICATIONS } from "@/lib/publications";
import { ADVISORS, TEAM } from "@/lib/team";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "About us | bioERGOtech Foundation" },
  description: "A non-profit foundation connecting research, industry, universities and schools around the life sciences.",
  alternates: { canonical: "/about-us" },
};

const PILLARS = [
  { title: "Students build", text: "Teams work on real projects, with mentors from research and industry. Free." },
  { title: "Members contribute", text: "Companies support the work and propose challenges, under Foundation rules." },
  { title: "Italy, then Europe", text: "Established in Taranto, launched in Rome, building a national network." },
];

const HOW = [
  { icon: FlaskConical, title: "Programmes", text: "Free student programmes, an open online course and expert talks." },
  { icon: Users, title: "Mentors and Commission", text: "Mentors guide teams. An independent Commission evaluates every project delivered." },
  { icon: Mic, title: "December on stage", text: "Ten finalist school teams presented on 10 December 2026." },
  { icon: Microscope, title: "Research", text: "Peer-reviewed work with clinicians and scientists." },
];

const STORY: Milestone[] = [
  { when: "Oct 2024", text: "First Biotech Days: 1,200+ participants." },
  { when: "Apr 2025", text: "Foundation established as a non-profit." },
  { when: "Oct 2025", text: "Official launch at Palazzo Montecitorio." },
  { when: "May 2026", text: "Member companies begin joining." },
  { when: "Jul to Sep 2026", text: "Free programme opens to schools, then universities." },
  { when: "Dec 2026", text: "82 student projects delivered. Finalists on stage." },
  { when: "2027", text: "Ambassadors build chapters. Europe in preparation." },
];

const VALUES = [
  { icon: HeartHandshake, title: "Servant Ambition", text: "Breakthroughs that serve people, pursued with humility." },
  { icon: Compass, title: "Intelligent Agency", text: "Act with autonomy and responsibility." },
  { icon: Leaf, title: "Sustainable Impact", text: "Scientifically sound, economically viable." },
  { icon: Share2, title: "Generous Excellence", text: "Share freely. Set high standards." },
  { icon: Orbit, title: "Proximity to Genius", text: "Bring exceptional people close together." },
  { icon: Route, title: "Adaptive Resilience", text: "Treat setbacks as redirection." },
];

export default function AboutUs() {
  return (
    <EditorialPage>
      <SplitHero
        eyebrow="About the Foundation"
        title="A foundation for the *life sciences*."
        lead="A non-profit connecting the people who research, apply, teach and study the life sciences."
        photo={PHOTOS.press}
        focus="38% 50%"
      >
        <a href="#team" className={s.btn}>
          Meet the team
        </a>
      </SplitHero>

      <section className={`${s.bandDark} ${i.cinema}`} id="mission">
        <div className={i.backdrop}>
          <Image src={PHOTOS.president.src} alt={PHOTOS.president.alt} fill sizes="100vw" style={{ objectPosition: "60% 30%" }} />
        </div>
        <div className={s.wrap}>
          <h2 className={i.cinemaTitle}>Research, industry and education, working together.</h2>
        </div>
      </section>

      <section className={s.band} aria-label="What the Foundation brings together">
        <div className={s.wrap}>
          <Rise className={i.pillars}>
            {PILLARS.map((p) => (
              <li key={p.title}>
                <h3 className={i.big}>{p.title}</h3>
                <p>{p.text}</p>
              </li>
            ))}
          </Rise>
        </div>
      </section>

      <section className={`${s.band} ${i.mint} ${i.reason}`} aria-label="Our name">
        <div className={s.wrap}>
          <p className={i.words}>
            <span>bio</span>
            <i aria-hidden="true" />
            <span lang="la">ergo</span>
            <i aria-hidden="true" />
            <span>tech</span>
          </p>
          <p className={i.therefore}>Biology, therefore technology.</p>
        </div>
      </section>

      <section className={`${s.bandDark} ${s.bandDeep}`} id="how-we-work">
        <div className={s.wrap}>
          <div className={i.head}>
            <h2 className={s.h2}>Four ways we do the work.</h2>
          </div>
          <Rise className={`${i.tiles} ${i.onDark}`}>
            {HOW.map((x) => (
              <li key={x.title} className={i.tile}>
                <x.icon size={40} strokeWidth={1.4} aria-hidden="true" />
                <h3 className={i.big}>{x.title}</h3>
                <p>{x.text}</p>
              </li>
            ))}
          </Rise>
        </div>
      </section>

      <section className={s.band} id="story">
        <div className={s.wrap}>
          <h2 className={s.h2}>From first gathering to regional chapters.</h2>
          <Milestones items={STORY} />
        </div>
      </section>

      {/* The founder's own words, as published: an excerpt, not rewritten. */}
      <section id="founder" aria-label="From the founder">
        <figure className={i.founder}>
          <div className={i.founderPhoto}>
            <Image
              src="/assets/images/News/Interview-Guido-Putignano/Guido Putignano.jpg"
              alt="Guido Putignano"
              fill
              sizes="(max-width: 960px) 100vw, 42vw"
            />
          </div>
          <div className={i.founderWords}>
            <blockquote>
              &ldquo;Our mission is not to make research incrementally better. It is to make it fundamentally smarter, so
              that breakthroughs reach the people who need them most.&rdquo;
            </blockquote>
            <figcaption>
              <b>Guido Putignano</b>
              President and Founder
            </figcaption>
          </div>
        </figure>
      </section>

      <section className={s.band} id="record">
        <div className={s.wrap}>
          <div className={i.head}>
            <h2 className={s.h2}>
              Our research, <span className={i.nowrap}>peer-reviewed</span> and published.
            </h2>
            <Link href="/programmes#research" className={s.link}>
              See research programmes
            </Link>
          </div>
          <Rise className={i.covers}>
            {PUBLICATIONS.map((pub) => (
              <li key={pub.doi}>
                <a href={pub.href} target="_blank" rel="noopener noreferrer" className={i.cover}>
                  <h3>{pub.venue}</h3>
                  <p>{pub.title}</p>
                  <div className={i.coverFoot}>
                    <b>{pub.year}</b>
                    <span>doi:{pub.doi}</span>
                  </div>
                </a>
              </li>
            ))}
          </Rise>
        </div>
      </section>

      <section className={s.bandSoft} id="values">
        <div className={s.wrap}>
          <div className={i.head}>
            <h2 className={s.h2}>Six values that guide us.</h2>
          </div>
          <Rise className={`${i.cross} ${i.crossThree}`}>
            {VALUES.map((v) => (
              <li key={v.title}>
                <v.icon size={34} strokeWidth={1.5} aria-hidden="true" />
                <h3 className={i.big}>{v.title}</h3>
                <p>{v.text}</p>
              </li>
            ))}
          </Rise>
        </div>
      </section>

      <section className={s.band} id="team">
        <TeamWall
          title="The people behind the Foundation."
          groups={[
            { id: "leadership", label: "Leadership and team", people: TEAM },
            { id: "advisors", label: "Advisory Board", people: ADVISORS },
          ]}
        />
      </section>

      <Closing id="get-involved" title="Take part in the Foundation&rsquo;s work." photo={PHOTOS.auditorium} focus="50% 60%">
        <div className={s.actions}>
          <Link href="/partner-with-us" className={s.btn}>
            Partner with us
          </Link>
          <Link href="/ambassadors" className={s.btnLine}>
            Become an Ambassador
          </Link>
        </div>
      </Closing>
    </EditorialPage>
  );
}
