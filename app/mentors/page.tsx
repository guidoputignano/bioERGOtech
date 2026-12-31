import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Compass, Mail, Quote, Scale } from "lucide-react";
import { JsonLd, breadcrumbs } from "@/components/json-ld";
import { EditorialPage } from "@/components/site/editorial-page";
import { Closing, SplitHero } from "@/components/site/inner";
import { Journey } from "@/components/site/journey";
import { PHOTOS } from "@/components/site/parts";
import { Rise } from "@/components/site/rise";
import s from "@/components/site/editorial.module.css";
import i from "@/components/site/inner.module.css";
import { mentorPhoto } from "@/lib/mentor-photos";
import { loadPublishedMentors } from "@/lib/mentors";
import { MENTOR_CANDIDATURA_PATH, MENTOR_PATH } from "@/app/eventi/vivere-piu-a-lungo/universita/content";
import { LINEE_GUIDA_MENTOR_PATH } from "@/app/eventi/vivere-piu-a-lungo/linee-guida-mentor/content";
import m from "./mentors.module.css";

/*
 * The mentors: why to become one, how it works and who they are. The list is
 * read at each request, so that a mentor approved today is here today.
 *
 * No Person structured data, on purpose: the mentors agreed to appear on this
 * page, not to become a record that search engines copy elsewhere.
 */
export const dynamic = "force-dynamic";

const TITLE = "Become a mentor | bioERGOtech Foundation";
const DESCRIPTION = "Guide student teams working on life-science projects. Start with one conversation.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: MENTOR_PATH },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `https://www.bioergotech.org${MENTOR_PATH}`,
    images: [PHOTOS.mentoring.src],
    type: "website",
  },
};

/** The options of the application form. `weeks` are the weeks of a month with an hour in them. */
const TIME = [
  { title: "One conversation", text: "Feedback on a single project.", weeks: null },
  { title: "An hour a month", text: "Follow a project from a distance.", weeks: [0] },
  { title: "An hour every two weeks", text: "Stay close to the key decisions.", weeks: [0, 2] },
  { title: "An hour a week", text: "Work beside a team as it builds.", weeks: [0, 1, 2, 3] },
];

const GAINS = [
  { title: "Fresh questions", text: "See your field through people meeting it for the first time." },
  { title: "Clearer explanations", text: "Practise making complex work simple." },
  { title: "A visible contribution", text: "Appear on this page, only if you wish." },
];

const STEPS = [
  { title: "Apply", text: "Tell us your field and the time you can give." },
  { title: "We review", text: "Our scientific team reads every application and looks at what current teams need." },
  { title: "Meet", text: "Students find the professional contact you choose in their programme area. For university teams, we can suggest a match." },
  { title: "Guide", text: "You ask, challenge and point the way. The team does the work." },
];

const WHO = [
  "Researchers and lecturers",
  "PhD students and postdocs",
  "Clinicians and health professionals",
  "Industry scientists",
  "Founders and innovators",
];

const PRINCIPLES = [
  { icon: Compass, title: "Guide, not author", text: "The project belongs to the team." },
  { icon: Scale, title: "Never your own judge", text: "If you mentor a team, you do not evaluate it." },
  { icon: Mail, title: "Professional contact", text: "Some students are minors. Every mentor accepts our guidelines." },
  { icon: Quote, title: "Fair credit", text: "Contributions to published work are recognised properly." },
];

/** The mentor's photograph, or their initials on a tile of the same size. */
function Portrait({ id, name, initials }: { id: string; name: string; initials: string }) {
  const photo = mentorPhoto(id);
  if (!photo) {
    return (
      <span className={`${m.portrait} ${m.initials}`} aria-hidden="true">
        {initials}
      </span>
    );
  }
  return (
    <span className={`${m.portrait} ${m.photo}`}>
      <Image src={photo} alt={name} width={76} height={76} sizes="(max-width: 620px) 56px, 76px" />
    </span>
  );
}

/** A month as four weeks, with the ones that hold an hour filled in. A single conversation is one dot. */
function Month({ weeks }: { weeks: number[] | null }) {
  return (
    <svg className={m.month} viewBox="0 0 172 34" aria-hidden="true">
      {weeks === null ? (
        <circle cx="17" cy="17" r="16" className={m.on} />
      ) : (
        [0, 1, 2, 3].map((w) => <circle key={w} cx={17 + w * 46} cy="17" r="16" className={weeks.includes(w) ? m.on : m.off} />)
      )}
    </svg>
  );
}

export default async function MentorsPage() {
  const mentors = await loadPublishedMentors();
  // The invitation closes the last row, whatever its length: four cards wide on desktop, two on tablet.
  const rest = { "--four": 4 - (mentors.length % 4), "--two": 2 - (mentors.length % 2) } as CSSProperties;

  return (
    <EditorialPage>
      <JsonLd data={breadcrumbs([{ name: "Mentors", path: MENTOR_PATH }])} />
      <SplitHero
        eyebrow="Mentors"
        title="Help a team think like *scientists*."
        lead="Guide students working on life-science projects. One good conversation can change their direction."
        photo={PHOTOS.mentoring}
        focus="40% 60%"
      >
        <Link href={MENTOR_CANDIDATURA_PATH} className={s.btn}>
          Apply as a mentor
        </Link>
        <a href="#mentors" className={s.btnLine}>
          Meet the mentors
        </a>
      </SplitHero>

      <section className={s.bandSoft} id="time">
        <div className={s.wrap}>
          <div className={i.head}>
            <h2 className={s.h2}>Give the time you have.</h2>
            <p>You choose when you apply. We can also agree it around a project.</p>
          </div>
          <Rise className={m.time}>
            {TIME.map((t) => (
              <li key={t.title}>
                <Month weeks={t.weeks} />
                <h3 className={i.big}>{t.title}</h3>
                <p>{t.text}</p>
              </li>
            ))}
          </Rise>
        </div>
      </section>

      <section className={s.band} id="gain">
        <div className={s.wrap}>
          <div className={i.head}>
            <h2 className={s.h2}>Good questions work both ways.</h2>
          </div>
          <Rise className={i.pillars}>
            {GAINS.map((g) => (
              <li key={g.title}>
                <h3 className={i.big}>{g.title}</h3>
                <p>{g.text}</p>
              </li>
            ))}
          </Rise>
        </div>
      </section>

      <section className={s.band} id="how">
        <div className={s.wrap}>
          <div className={i.head}>
            <h2 className={s.h2}>How it works, in four steps.</h2>
          </div>
          <Journey steps={STEPS} photo={PHOTOS.auditorium} focus="42% 60%" />
        </div>
      </section>

      <section className={s.bandSoft} id="mentors">
        <div className={s.wrap}>
          <div className={i.head}>
            <h2 className={s.h2}>Meet the mentors.</h2>
            {mentors.length > 0 && <p>They bring experience from biology, medicine, engineering, data and physics.</p>}
          </div>
          {mentors.length > 0 ? (
            <>
              <ul className={m.grid} style={rest}>
                {mentors.map((x) => (
                  <li key={x.id} className={m.card}>
                    <Portrait id={x.id} name={x.name} initials={x.initials} />
                    <div className={m.who}>
                      <h3>{x.name}</h3>
                      {x.role && <p className={m.role}>{x.role}</p>}
                      <p className={m.organisation}>{x.organisation}</p>
                      {x.areas.length > 0 && <p className={m.areas}>{x.areas.slice(0, 3).join(", ")}</p>}
                    </div>
                    {x.profile && (
                      <details className={m.profile}>
                        <summary>
                          Read profile<span className={i.srOnly}> of {x.name}</span>
                        </summary>
                        <p>{x.profile}</p>
                      </details>
                    )}
                  </li>
                ))}
                <li className={m.invite}>
                  <h3 className={i.big}>Could this be you?</h3>
                  <Link href={MENTOR_CANDIDATURA_PATH} className={s.btn}>
                    Apply as a mentor
                  </Link>
                </li>
              </ul>
              <p className={m.note}>
                Only mentors who agreed to appear are shown. Profiles are in their own words, in Italian or English.
              </p>
            </>
          ) : (
            <div className={m.empty}>
              <p className={s.lead}>The mentor list is being updated. Applications are open.</p>
              <Link href={MENTOR_CANDIDATURA_PATH} className={s.btn}>
                Apply as a mentor
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className={`${s.band} ${i.mint}`} id="who">
        <div className={s.wrap}>
          <div className={i.head}>
            <h2 className={s.h2}>Experience matters more than title.</h2>
          </div>
          <Rise className={i.whoList}>
            {WHO.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </Rise>
        </div>
      </section>

      <section className={`${s.bandDark} ${s.bandDeep}`} id="good-to-know">
        <div className={s.wrap}>
          <div className={i.head}>
            <h2 className={s.h2}>Simple rules, for everyone&apos;s benefit.</h2>
            <Link href={LINEE_GUIDA_MENTOR_PATH} className={s.link}>
              Read the mentor guidelines (in Italian)
            </Link>
          </div>
          <Rise className={`${i.cross} ${i.onDark}`}>
            {PRINCIPLES.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <Icon size={38} strokeWidth={1.4} aria-hidden="true" />
                <h3 className={i.big}>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </Rise>
        </div>
      </section>

      <Closing id="apply" title="Start with one conversation." photo={PHOTOS.bioshot} focus="50% 40%">
        <p className={s.lead}>The form takes a few minutes and is currently in Italian.</p>
        <div className={s.actions}>
          <Link href={MENTOR_CANDIDATURA_PATH} className={s.btn}>
            Apply as a mentor
          </Link>
        </div>
      </Closing>
    </EditorialPage>
  );
}
