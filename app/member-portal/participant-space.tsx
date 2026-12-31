import Link from "next/link";
import { COURSE_LESSONS, INTRO_SLUG, PHASES, TRACKS, type Lesson } from "@/app/courses/course-data";
import {
  ISTRUZIONI_DOCENTE_PATH,
  REFERENTE_PATH,
  STUDENTE_PATH,
} from "@/app/eventi/vivere-piu-a-lungo/licei/content";
import { TALK_PATH } from "@/app/eventi/vivere-piu-a-lungo/talk/content";
import s from "@/components/site/editorial.module.css";
import type { StudentState } from "@/lib/course/data";
import { nextLesson, nextStep } from "@/lib/course/next-step";
import { JoinSchool } from "@/app/auth/join/join-school";
import type { AccountName } from "@/lib/auth/join";
import type { PublicDocument, UpcomingItem } from "./data";
import { MyDetails, type Details } from "./my-details";
import p from "./portal.module.css";

/*
 * The personal space of whoever registered for the Agentic AI High School
 * Innovation Program: where they are, the one thing to do next, and the way to
 * everything else. Rendered on the server from what page.tsx has read for the
 * account of the session. It shows only what exists: a progress that cannot be
 * read is not shown as zero.
 */

export type Role = "Participant" | "Student" | "Teacher" | "Judge" | "Partner" | "Admin";

const COURSE = "/courses/agentic-ai";
const EMAIL = "info@bioergotech.org";

const PHASE_LINES: Record<number, string> = {
  1: "Understand AI agents.",
  2: "Find your idea and your track.",
  3: "Make your prototype work.",
  4: "Submit and share your work.",
};

const lessonHref = (l: Lesson) => (l.slug === INTRO_SLUG ? COURSE : `${COURSE}/lesson/${l.slug}`);

type Props = {
  name: string;
  role: Role;
  isAdmin: boolean;
  isTeacher: boolean;
  /** Registered with a school code: team, mentors and certificate are in the student area. */
  isSchoolStudent: boolean;
  /** The student area of a university participant. */
  universityArea: string | null;
  /** The committee area of an active judge, with the scorecards. */
  committeeArea: string | null;
  /** A judge with no other role: no course step, project or certificate to chase. */
  judgeOnly: boolean;
  /** For an account that could join a school. With a code the step is in front, without one it is a small row. */
  joinSchool: { code: string; name: AccountName } | null;
  course: StudentState | null;
  upcoming: { items: UpcomingItem[]; failed: boolean };
  documents: PublicDocument[];
  details: Details;
};

export function ParticipantSpace({ name, role, isAdmin, isTeacher, isSchoolStudent, universityArea, committeeArea, judgeOnly, joinSchool, course, upcoming, documents, details }: Props) {
  const step = nextStep(course, isSchoolStudent);
  return (
    <div className={p.space}>
      <header className={p.welcome}>
        <div className={s.wrap}>
          <div className={p.welcomeTop}>
            <span className={p.pill}>{role}</span>
            <div className={p.account}>
              {isAdmin && (
                <Link href="/member-portal?admin=overview" className={p.quiet}>
                  Admin tools
                </Link>
              )}
              {/* A route that ends the session: a Link would prefetch it. */}
              <a href="/auth/sign-out" className={p.quiet}>
                Sign out
              </a>
            </div>
          </div>
          <h1>{name ? `Welcome, ${name}` : "Welcome"}</h1>
          <p className={s.lead}>Here is where you are and what to do next.</p>
        </div>
      </header>

      <div className={`${s.wrap} ${p.stack}`}>
        {isTeacher && (
          <section className={p.referente} aria-labelledby="referente-title">
            <div>
              <p className={p.eyebrow}>School Referente</p>
              <h2 id="referente-title">Your students and teams</h2>
              <p>Follow your school&rsquo;s teams and find your certificate.</p>
            </div>
            <div className={p.referenteActions}>
              <Link href={REFERENTE_PATH} className={s.btn}>
                Open teacher console
              </Link>
              <Link href={ISTRUZIONI_DOCENTE_PATH} className={s.link}>
                Teacher instructions (in Italian)
              </Link>
            </div>
          </section>
        )}

        {committeeArea && (
          <Area
            id="committee"
            eyebrow="Evaluation committee"
            title="Your scorecards"
            text="Read and score the projects assigned to you."
            href={committeeArea}
            label="Open committee area"
          />
        )}
        {isSchoolStudent && (
          <Area id="school" eyebrow="School edition" title="Your student area" text="Your team, your mentors and your certificate." href={STUDENTE_PATH} label="Open student area" />
        )}
        {universityArea && (
          <Area id="university" eyebrow="University path" title="Your student area" text="Your team and your mentors." href={universityArea} label="Open student area" />
        )}

        {/* First when a code is waiting: it is what they registered for. */}
        {joinSchool?.code && (
          <section className={p.join} aria-labelledby="join-title">
            <div>
              <p className={p.eyebrow}>School edition</p>
              <h2 id="join-title">Join your school</h2>
              <p>Add your class, so your teacher can find you and you can join a team.</p>
            </div>
            <JoinSchool code={joinSchool.code} name={joinSchool.name} />
          </section>
        )}

        {!judgeOnly && (
          <section className={`${s.bandDark} ${p.next}`} aria-labelledby="next-title">
            <div>
              <p className={p.eyebrow}>Next step</p>
              <h2 id="next-title">{step.title}</h2>
              <p>{step.text}</p>
            </div>
            <Link href={step.cta.href} className={s.btn}>
              {step.cta.label}
            </Link>
          </section>
        )}

        <div className={p.columns}>
          <Lessons course={course} />

          <div className={p.side}>
            <Upcoming {...upcoming} />
            {!judgeOnly && (
              <>
                <Project isSchoolStudent={isSchoolStudent} joinAs={joinSchool && !joinSchool.code ? joinSchool.name : null} />
                <Certificate isSchoolStudent={isSchoolStudent} isTeacher={isTeacher} />
              </>
            )}
            <Resources isSchoolStudent={isSchoolStudent} documents={documents} />
          </div>
        </div>

        <section className={p.details} id="details" aria-labelledby="details-title">
          <div>
            <h2 id="details-title">My details</h2>
            <p>
              You sign in as <b>{details.email}</b>.
            </p>
          </div>
          <MyDetails details={details} />
        </section>
      </div>
    </div>
  );
}

/** A link to another area of the account, which checks the session on its own. */
function Area({ id, eyebrow, title, text, href, label }: { id: string; eyebrow: string; title: string; text: string; href: string; label: string }) {
  return (
    <section className={p.referente} aria-labelledby={`${id}-title`}>
      <div>
        <p className={p.eyebrow}>{eyebrow}</p>
        <h2 id={`${id}-title`}>{title}</h2>
        <p>{text}</p>
      </div>
      <div className={p.referenteActions}>
        <Link href={href} className={s.btn}>
          {label}
        </Link>
      </div>
    </section>
  );
}

/* ─── Lessons ─── */

function Lessons({ course }: { course: StudentState | null }) {
  const done = new Set(course?.lessons.doneSlugs);
  const next = course ? nextLesson(course) : null;
  const openPhase = next?.phase ?? 1;
  const completed = course?.lessons.done ?? 0;

  return (
    <section className={p.lessons} id="lessons" aria-labelledby="lessons-title">
      <h2 id="lessons-title">My course and lessons</h2>
      <p>Four phases, one step at a time. Choose the track that suits you.</p>

      {course && (
        <div className={p.progress}>
          <p>
            <b>{completed}</b> {completed === 1 ? "lesson" : "lessons"} completed
          </p>
          {/* One mark for each lesson, in four groups: the words above and the list below say the same. */}
          <div className={p.track} aria-hidden="true">
            {PHASES.map((ph) => (
              <span key={ph.phase} style={{ flexGrow: COURSE_LESSONS.filter((l) => l.phase === ph.phase && l.slug !== INTRO_SLUG).length }}>
                {COURSE_LESSONS.filter((l) => l.phase === ph.phase && l.slug !== INTRO_SLUG).map((l) => (
                  <i key={l.slug} data-state={done.has(l.slug) ? "done" : l === next ? "next" : undefined} />
                ))}
              </span>
            ))}
          </div>
        </div>
      )}

      {PHASES.map((ph) => {
        const lessons = COURSE_LESSONS.filter((l) => l.phase === ph.phase);
        const firstTrack = lessons.find((l) => l.track !== "all");
        return (
          <details key={ph.phase} className={p.phase} open={ph.phase === openPhase}>
            <summary>
              <span className={p.phaseNumber}>Phase {ph.phase}</span>
              <span className={p.phaseName}>
                {ph.name}
                <small>{PHASE_LINES[ph.phase]}</small>
              </span>
              <span className={p.phaseWeeks}>{ph.weeks}</span>
            </summary>
            <ol>
              {lessons.map((l) => {
                // Once one track lesson is done, the other two are no longer asked for.
                const spare = l.track !== "all" && !!course?.lessons.trackDone;
                const state =
                  !course || l.slug === INTRO_SLUG ? null : done.has(l.slug) ? "Completed" : l === next ? "Next" : spare ? null : "To do";
                const track = TRACKS.find((x) => x.id === l.track);
                return (
                  <li key={l.slug}>
                    {l === firstTrack && <p className={p.trackNote}>Complete at least one of these three.</p>}
                    <Link href={lessonHref(l)} className={p.lesson} data-state={state ?? undefined}>
                      <span className={p.lessonNumber}>{/\d/.test(l.number) ? l.number : ""}</span>
                      <span className={p.lessonTitle}>
                        {l.title}
                        <small>
                          {l.duration}
                          {track && ` · Track ${track.id}, ${track.name}`}
                        </small>
                      </span>
                      {state && <span className={p.state}>{state}</span>}
                    </Link>
                  </li>
                );
              })}
            </ol>
          </details>
        );
      })}

      <p className={p.more}>
        <Link href={COURSE} className={s.link}>
          View the full curriculum
        </Link>
      </p>
    </section>
  );
}

/* ─── The other sections ─── */

function Upcoming({ items, failed }: { items: UpcomingItem[]; failed: boolean }) {
  return (
    <section id="events" aria-labelledby="events-title">
      <h2 id="events-title">Upcoming events and deadlines</h2>
      {items.length > 0 && (
        <ul className={p.list}>
          {items.map((x) => (
            <li key={x.id}>
              <p className={p.when}>{x.date}</p>
              <h3 lang={x.lang}>{x.title}</h3>
              <p>
                {x.place}
                {x.href && (
                  <>
                    {x.place && " · "}
                    <a href={x.href} className={s.link} {...(x.href.startsWith("/") ? {} : { target: "_blank", rel: "noopener noreferrer" })}>
                      Details<span className={p.srOnly}>: {x.title}</span>
                    </a>
                  </>
                )}
              </p>
            </li>
          ))}
        </ul>
      )}
      {items.length === 0 && (
        <p className={p.empty}>
          {failed
            ? "Events could not be loaded. Please try again."
            : "Nothing scheduled right now. New talks and dates will appear here."}
        </p>
      )}
      <p className={p.more}>
        <Link href={TALK_PATH} className={s.link}>
          See the talks
        </Link>
      </p>
    </section>
  );
}

function Row({ title, text, href, label }: { title: string; text: string; href: string; label: string }) {
  return (
    <li>
      <h3>{title}</h3>
      <p>{text}</p>
      <Link href={href} className={s.link}>
        {label}
      </Link>
    </li>
  );
}

/** `joinAs`: the name of whoever could join a school and has no code waiting. */
function Project({ isSchoolStudent, joinAs }: { isSchoolStudent: boolean; joinAs: AccountName | null }) {
  return (
    <section id="project" aria-labelledby="project-title">
      <h2 id="project-title">My team and project</h2>
      <p>You can work solo or in a team. Teams of 2 to 3 work well.</p>
      <ul className={p.list}>
        {isSchoolStudent && (
          <Row title="School edition: your team" text="See your team and mentors." href={STUDENTE_PATH} label="Go to student area" />
        )}
        <Row
          title="Set up your project"
          text="Create your GitHub repository, step by step."
          href={`${COURSE}/github`}
          label="Open the guide"
        />
        {joinAs && (
          <li>
            <details className={p.schoolCode}>
              <summary>
                <h3>Have a school code?</h3>
                <span>Add it to your account so your teacher can find you.</span>
                <span className={s.link}>
                  <span className={p.whenClosed}>Join your school</span>
                  <span className={p.whenOpen}>Close</span>
                </span>
              </summary>
              <JoinSchool name={joinAs} skippable={false} />
            </details>
          </li>
        )}
      </ul>
    </section>
  );
}

function Certificate({ isSchoolStudent, isTeacher }: { isSchoolStudent: boolean; isTeacher: boolean }) {
  return (
    <section id="certificate" aria-labelledby="certificate-title">
      <h2 id="certificate-title">
        Your certificate (<span lang="it">Attestato</span>)
      </h2>
      <ul className={p.list}>
        {isSchoolStudent ? (
          <Row
            title="School edition 2026"
            text="For confirmed students at participating schools who completed the lessons and whose team delivered its project."
            href={STUDENTE_PATH}
            label="Go to my certificate"
          />
        ) : (
          <>
            {isTeacher && (
              <Row
                title="Teacher certificate"
                text="Your certificate, and those of your students, are in the teacher console."
                href={REFERENTE_PATH}
                label="Open teacher console"
              />
            )}
            <Row
              title="Online course"
              text="Complete all the shared lessons and at least one track lesson, then submit your project. Once it passes the checks and our team approves it, you receive a certificate with a verification link."
              href={`${COURSE}/lesson/course-closing`}
              label="Check what is left"
            />
          </>
        )}
      </ul>
    </section>
  );
}

function Resources({ isSchoolStudent, documents }: { isSchoolStudent: boolean; documents: PublicDocument[] }) {
  const items = [
    { title: "Talks with Experts", text: "Hear from people working in the field.", href: TALK_PATH },
    { title: "GitHub guide", text: "Set up and submit your project.", href: `${COURSE}/github` },
    ...(isSchoolStudent
      ? [{ title: "School edition mentors", text: "For registered school students.", href: `${STUDENTE_PATH}#mentor` }]
      : []),
    { title: "Ask a question", text: "Use the questions box on any lesson page.", href: COURSE },
    { title: "Contact the Foundation", text: EMAIL, href: `mailto:${EMAIL}` },
    ...documents.map((d) => ({ title: d.title, text: d.description ?? "", href: d.url })),
  ];
  return (
    <section id="resources" aria-labelledby="resources-title">
      <h2 id="resources-title">Mentors and resources</h2>
      <ul className={p.links}>
        {items.map((x) => {
          const inside = (
            <>
              <b>{x.title}</b>
              {x.text && <span>{x.text}</span>}
            </>
          );
          return (
            <li key={x.title}>
              {x.href.startsWith("/") ? (
                <Link href={x.href}>{inside}</Link>
              ) : (
                <a href={x.href} {...(x.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  {inside}
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
