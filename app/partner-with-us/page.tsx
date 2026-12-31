import { ArrowDown, GraduationCap, Leaf, LockKeyhole, Scale } from "lucide-react";
import { EditorialPage } from "@/components/site/editorial-page";
import { Closing, SplitHero } from "@/components/site/inner";
import { LogoMarquee } from "@/components/site/logo-marquee";
import { PHOTOS } from "@/components/site/parts";
import { Rise } from "@/components/site/rise";
import s from "@/components/site/editorial.module.css";
import i from "@/components/site/inner.module.css";
import { GUARANTEES } from "@/lib/home/copia";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

/*
 * The proposal to member companies ("aziende socie"), from the strategy of
 * December 2026. Levels and fees are not decided yet, so the page says so
 * and invites companies to write. Companies are "members", never clients.
 */

export const metadata: Metadata = {
  title: { absolute: "Partner with us | bioERGOtech Foundation" },
  description: "Become a member company: support life-science education, propose challenges, rely on four guarantees.",
  alternates: { canonical: "/partner-with-us" },
};

const CONTACT = "/contact?subject=member-company";

const EXCHANGE = [
  {
    who: "Member companies",
    brings: "Support, expertise and challenge ideas.",
    receives: "A field to choose, projects to propose, lessons to give.",
  },
  {
    who: "Researchers and universities",
    brings: "Knowledge and method: mentors, speakers, Commission.",
    receives: "A practical route to students and schools.",
  },
  {
    who: "Students",
    brings: "Time, ideas and teamwork.",
    receives: "Free lessons, mentors and a December stage.",
  },
];

const STEPS = [
  { title: "Propose", text: "Choose a field set for the year. Propose a project for Foundation approval." },
  { title: "Build", text: "Student teams work with mentors. The Commission evaluates projects." },
  { title: "Present", text: "The best projects go public in December and shape the next edition." },
];

/** In the order of GUARANTEES. */
const GUARANTEE_ICONS = [Scale, Leaf, GraduationCap, LockKeyhole];

/* The drawings say how close the two sides are: near, sharing one thing, sharing several. */
const COLLABORATIONS = [
  {
    title: "Stay in touch",
    text: "Follow events, publications and people before deciding anything.",
    needs: "No agreement",
    circles: [
      [94, 75, 52],
      [206, 75, 52],
    ],
    shared: [],
  },
  {
    title: "Work on one problem",
    text: "Defined question, scope, timeline and named people on both sides.",
    needs: "Written IP and authorship agreement, before work starts",
    circles: [
      [116, 75, 56],
      [184, 75, 56],
    ],
    shared: [[150, 75]],
  },
  {
    title: "Work across programmes",
    text: "A standing relationship, usually with joint funding applications.",
    needs: "Written agreement and shared decision process",
    circles: [
      [84, 75, 56],
      [150, 75, 56],
      [216, 75, 56],
    ],
    shared: [
      [117, 75],
      [183, 75],
    ],
  },
];

export default function PartnerWithUs() {
  return (
    <EditorialPage>
      <SplitHero
        dark
        eyebrow="Member companies and partners"
        title="Bring students a challenge from *your field*."
        lead="Support the Foundation and propose challenges you know. We approve each for its educational value."
        photo={PHOTOS.panel}
        focus="52% 50%"
      >
        <Link href={CONTACT} className={s.btn}>
          Talk about membership
        </Link>
        <a href="#collaborations" className={s.btnLine}>
          Research collaborations
        </a>
      </SplitHero>

      <LogoMarquee title="Members and partners working with us." id="members" />

      <section className={s.bandSoft} id="membership">
        <div className={s.wrap}>
          <div className={i.head}>
            <h2 className={s.h2}>Everyone contributes. Everyone gains something.</h2>
          </div>
          <Rise className={i.trade}>
            {EXCHANGE.map((e) => (
              <li key={e.who}>
                <h3 className={i.big}>{e.who}</h3>
                <dl>
                  <div>
                    <dt>Brings</dt>
                    <dd>{e.brings}</dd>
                  </div>
                  <div>
                    <dt>Receives</dt>
                    <dd>{e.receives}</dd>
                    <span className={i.swap} aria-hidden="true">
                      <ArrowDown size={20} strokeWidth={2} />
                    </span>
                  </div>
                </dl>
              </li>
            ))}
          </Rise>
        </div>
      </section>

      <section className={s.band} id="process">
        <div className={s.wrap}>
          <div className={i.head}>
            <h2 className={s.h2}>How partnership works, in three steps.</h2>
            <span className={i.chip}>Company challenges open with the 2027 programme</span>
          </div>
          <Rise as="ol" className={i.stairs}>
            {STEPS.map((x, k) => (
              <li key={x.title} className={i.stair}>
                {k === 2 && (
                  <div className={i.backdrop}>
                    <Image src={PHOTOS.keynote.src} alt="" fill sizes="(max-width: 960px) 100vw, 420px" style={{ objectPosition: "46% 40%" }} />
                  </div>
                )}
                <b aria-hidden="true">{k + 1}</b>
                <div>
                  <h3 className={i.big}>{x.title}</h3>
                  <p>{x.text}</p>
                </div>
              </li>
            ))}
          </Rise>
          <p className={i.under}>
            <Link href="/partner-projects" className={s.link}>
              See what a challenge looks like
            </Link>
          </p>
        </div>
      </section>

      <section className={`${s.bandDark} ${s.bandDeep}`} id="guarantees">
        <div className={s.wrap}>
          <div className={i.head}>
            <h2 className={s.h2}>Four guarantees for schools and families.</h2>
          </div>
          <Rise className={`${i.cross} ${i.onDark}`}>
            {GUARANTEES.map((g, k) => {
              const Icon = GUARANTEE_ICONS[k];
              return (
                <li key={g.title}>
                  <Icon size={38} strokeWidth={1.4} aria-hidden="true" />
                  <h3 className={i.big}>{g.title}</h3>
                  <p>{g.text}</p>
                </li>
              );
            })}
          </Rise>
        </div>
      </section>

      <section className={s.band} id="collaborations">
        <div className={s.wrap}>
          <div className={i.head}>
            <h2 className={s.h2}>Research and institutional collaborations, three ways.</h2>
            <p>For hospitals, universities, research centres and public bodies. These are not paid tiers.</p>
          </div>
          <Rise className={i.shapes}>
            {COLLABORATIONS.map((c) => (
              <li key={c.title}>
                <svg viewBox="0 0 300 150" aria-hidden="true">
                  {c.circles.map(([x, y, r]) => (
                    <circle key={x} cx={x} cy={y} r={r} />
                  ))}
                  {c.shared.map(([x, y]) => (
                    <circle key={x} cx={x} cy={y} r={7} className={i.core} />
                  ))}
                </svg>
                <h3 className={i.big}>{c.title}</h3>
                <p>{c.text}</p>
                <span className={i.chip}>{c.needs}</span>
              </li>
            ))}
          </Rise>
        </div>
      </section>

      <Closing id="contact" title="Start with a short conversation." photo={PHOTOS.spotlight} focus="50% 30%">
        <p className={s.lead}>Tell us your company and field. Fees are being finalised and shared when you get in touch.</p>
        <div className={s.actions}>
          <Link href={CONTACT} className={s.btn}>
            Contact us about membership
          </Link>
          <Link href="/join-us#apply" className={s.btnLine}>
            Application form
          </Link>
        </div>
        <p className={i.mail}>
          <a href="mailto:partners@bioergotech.org" className={s.link}>
            partners@bioergotech.org
          </a>
        </p>
      </Closing>
    </EditorialPage>
  );
}
