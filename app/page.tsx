import { FaqSection } from "@/components/faq-section";
import { AudienceStage, type Audience } from "@/components/home/audience-stage";
import { EditionFlow } from "@/components/home/edition-flow";
import { HelixField } from "@/components/home/helix-field";
import { HeroFrame } from "@/components/home/hero-frame";
import { Milestones } from "@/components/home/milestones";
import { SurveyCharts } from "@/components/home/survey-charts";
import { Trajectory } from "@/components/home/trajectory";
import { Voices } from "@/components/home/voices";
import { Display } from "@/components/site/display";
import { EditorialPage } from "@/components/site/editorial-page";
import { LogoMarquee } from "@/components/site/logo-marquee";
import { NetworkMap } from "@/components/site/network-map";
import { Figure, Index, PHOTOS, SectionHead } from "@/components/site/parts";
import h from "@/components/home/home.module.css";
import s from "@/components/site/editorial.module.css";
import { FOR_SCHOOLS, HERO, IMPROVING, PROOF, SITE, STEPS, TIMELINE } from "@/lib/home/copia";
import Link from "next/link";
import type { Metadata } from "next";

/*
 * The homepage. Within five seconds a company, a researcher, a teacher or a
 * student should know what the Foundation does and how to take part. The words
 * and the figures live in lib/home/copia.ts, with their sources.
 */

export const metadata: Metadata = {
  title: { absolute: SITE.title },
  description: SITE.description,
  alternates: { canonical: "/" },
};

const AUDIENCES: Audience[] = [
  {
    id: "students",
    tab: "Students and families",
    title: "Work on a life‑science project with a team and a mentor.",
    brings: "Time, ideas and a willingness to work in a team.",
    receives: "Free online lessons, guidance from mentors and the chance to present in December.",
    proof: { figure: "4.2 / 5", text: "average student rating in our 2026 survey" },
    cta: { href: "/programmes", label: "Explore programmes" },
    photo: PHOTOS.president,
  },
  {
    id: "schools",
    tab: "Schools and teachers",
    title: "A free programme, organised and ready for your students.",
    brings: "Their students, and a teacher who follows the teams.",
    receives: "Online lessons, mentors, project evaluation and a certificate for students who complete the programme.",
    proof: { figure: "4.6 / 5", text: "for usefulness. 71% of teachers are ready to repeat it." },
    cta: { href: "/eventi/vivere-piu-a-lungo/licei", label: "Bring it to your school" },
    photo: PHOTOS.seats,
    focus: "60% 60%",
  },
  {
    id: "researchers",
    tab: "Researchers and universities",
    title: "Bring your research to students who want to understand it.",
    brings: "Knowledge and method, as mentors, speakers or members of the Commission.",
    receives: "A practical way to share their field with schools and university students.",
    proof: { figure: "82", text: "student projects delivered in 2026" },
    cta: { href: "/join-us", label: "Offer your expertise" },
    photo: PHOTOS.spotlight,
    focus: "60% 50%",
  },
  {
    id: "companies",
    tab: "Member companies",
    title: "Give students a real question from your field.",
    brings: "Support for the Foundation, professional expertise and ideas for challenges.",
    receives: "A choice among the programme's fields, and the opportunity to propose projects and give lessons.",
    proof: { figure: "2027", text: "Company challenges open with the next programme." },
    cta: { href: "/partner-with-us", label: "Become a member company" },
    photo: PHOTOS.fireside,
    focus: "62% 50%",
  },
];

export default function Home() {
  return (
    <EditorialPage>
      {/* ── Hero ── */}
      <header className={h.hero} id="home">
        <div className={`${s.wrap} ${h.heroGrid}`}>
          <div>
            <p className={`${s.eyebrow} ${s.eyebrowRule}`}>{HERO.eyebrow}</p>
            <Display className={h.heroTitle} text={HERO.title} />
            <p className={h.heroLead}>{HERO.lead}</p>
            <div className={`${s.actions} ${h.heroActions}`}>
              <Link href="/programmes" className={s.btn}>
                Explore programmes
              </Link>
              <Link href="/partner-with-us" className={s.btnLine}>
                Partner with us
              </Link>
            </div>
            <dl className={h.proofLine}>
              {PROOF.map((x) => (
                <div key={x.label}>
                  <dt>{x.label}</dt>
                  <dd>{x.number}</dd>
                </div>
              ))}
            </dl>
          </div>
          <HelixField className={h.helix} />
          <HeroFrame
            photos={[PHOTOS.hero, PHOTOS.fireside, PHOTOS.president, PHOTOS.panel]}
            focus={["80% 50%", "62% 50%", "56% 50%", "50% 50%"]}
          />
        </div>
      </header>

      <LogoMarquee title="Members and partners who work with the Foundation." />

      {/* ── 01 How it works ── */}
      <section className={s.bandSoft} id="mission">
        <div className={`${s.wrap} ${h.pathway}`}>
          <div className={s.sticky}>
            <Index n="01">How it works</Index>
            <h2 className={s.h2}>Four steps into the life sciences.</h2>
            <p className={`${s.lead} ${h.under}`}>
              A student needs access, a researcher to learn from, a real question to work on and a community to join. The
              Foundation provides each in turn.
            </p>
          </div>
          <ol className={h.steps}>
            {STEPS.map((x, i) => (
              <li key={x.title}>
                <span className={h.stepNumber} aria-hidden="true">
                  0{i + 1}
                </span>
                <div>
                  <h3>{x.title}</h3>
                  <p>{x.text}</p>
                  <p className={h.evidence}>{x.evidence}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── 02 Results to date ── */}
      <section className={s.band} id="impact">
        <div className={s.wrap}>
          <SectionHead n="02" label="Results to date" title="The work so far, in numbers.">
            <p className={s.lead}>
              The first Biotech Days took place in October 2024. Two years later, students presented their own projects on
              stage.
            </p>
          </SectionHead>
          <Trajectory />
          <EditionFlow />
          <SurveyCharts />
        </div>
      </section>

      {/* ── 03 Take part ── */}
      <section className={s.bandSoft} id="get-involved">
        <div className={s.wrap}>
          <SectionHead n="03" label="Take part" title="Find where you come in.">
            <p className={s.lead}>Each group contributes something different. Choose yours.</p>
          </SectionHead>
          <AudienceStage audiences={AUDIENCES} />
        </div>
      </section>

      {/* ── 04 Ambassador Network ── */}
      <section className={`${s.bandDark} ${s.bandDeep}`} id="ambassadors">
        <div className={s.wrap}>
          <NetworkMap>
            <Index n="04">Ambassador Network</Index>
            <h2 className={s.h2}>A chapter for every region of Italy.</h2>
            <p className={`${s.lead} ${h.under}`}>
              Ambassadors connect the schools, universities, researchers and companies around them with the Foundation.
              Applications are open in all 20 regions, and European chapters will follow.
            </p>
            <p className={s.text}>
              <Link href="/ambassadors" className={s.link}>
                What an Ambassador does
              </Link>
            </p>
          </NetworkMap>
        </div>
      </section>

      {/* ── 05 December 2026, and the timeline ── */}
      <section className={s.band} id="story">
        <div className={s.wrap}>
          <SectionHead n="05" label="December 2026" title="2026, on stage.">
            <p className={s.lead}>
              On 10 December, ten finalist school teams presented their projects at the PalaMazzola. The following day,
              the Innovation Showcase brought startups, spin-offs and research centres to Teatro Fusco.
            </p>
          </SectionHead>
          <div className={h.essay}>
            <Figure photo={PHOTOS.hero} sizes="(max-width: 860px) 100vw, 850px" />
            <Figure photo={PHOTOS.panel} sizes="(max-width: 760px) 115vw, 640px" />
            <Figure photo={PHOTOS.spotlight} sizes="(max-width: 760px) 140vw, 740px" />
            <Figure photo={PHOTOS.press} sizes="(max-width: 860px) 100vw, 740px" />
          </div>
          <h3 className={`${s.h2Small} ${h.journeyTitle}`}>The Foundation, year by year.</h3>
          <Milestones items={TIMELINE} />
        </div>
      </section>

      {/* ── 06 In their words ── */}
      <section className={s.bandSoft} id="voices">
        <div className={s.wrap}>
          <Index n="06">In their words</Index>
          <h2 className={s.h2}>What students told us.</h2>
          <div className={h.spread}>
            <Figure photo={PHOTOS.keynote} sizes="(max-width: 960px) 115vw, 860px" />
            <Voices />
          </div>
          <p className={h.improving}>{IMPROVING}</p>
        </div>
      </section>

      {/* ── 07 For schools and principals ── */}
      <section className={`${s.band} ${h.schools}`} id="schools">
        <div className={s.wrap}>
          <SectionHead n="07" label="For schools and principals" title="Bring the programme to your school.">
            <p className={s.lead}>
              The Foundation runs the programme from the first lesson to the December event. The school brings its
              students and one teacher who follows them.
            </p>
            <div className={`${s.actions} ${h.schoolsActions}`}>
              <Link href="/eventi/vivere-piu-a-lungo/licei" className={s.btn}>
                Programme for high schools
              </Link>
              <Link href="/contact" className={s.link}>
                Contact us for 2027
              </Link>
            </div>
          </SectionHead>
          <ul className={h.reasons}>
            {FOR_SCHOOLS.map((x) => (
              <li key={x.title}>
                <h3 className={s.h3}>{x.title}</h3>
                <p>{x.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FaqSection />

      {/* ── Closing ── */}
      <section className={s.bandDark} id="contact">
        <div className={`${s.wrap} ${s.head}`}>
          <h2 className={`${s.h2} ${h.closingTitle}`}>Take part in the Foundation&rsquo;s work.</h2>
          <div>
            <p className={s.lead}>
              We work with companies, universities, research centres and schools. We also welcome people ready to represent
              the Foundation in their region.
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
        </div>
      </section>
    </EditorialPage>
  );
}
