import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { Reveal } from "@/components/home/reveal";
import { Guarantees, PageHero, PHOTOS } from "@/components/site/parts";
import s from "@/components/site/editorial.module.css";
import Link from "next/link";
import type { Metadata } from "next";

/*
 * The proposal to member companies ("aziende socie"), from the strategy of
 * December 2026: what each side brings and receives, the yearly cycle and the
 * four guarantees. Levels and fees are not decided yet, so the page says so
 * and invites companies to write. Companies are "members", never clients.
 */

export const metadata: Metadata = {
  title: { absolute: "Partner with us | bioERGOtech Foundation" },
  description:
    "Become a member company of the bioERGOtech Foundation: support young people in the life sciences, propose formative challenges in your field, and rely on four clear guarantees.",
  alternates: { canonical: "/partner-with-us" },
};

const CONTACT = "/contact?subject=member-company";

const EXCHANGE = [
  {
    who: "Member companies",
    brings: "Support for the Foundation, their expertise, and projects for students to work on.",
    receives:
      "A choice, among the programme's fields, of the one students work in. The chance to propose projects close to their sector and to give lessons.",
  },
  {
    who: "Researchers and universities",
    brings: "Knowledge and method, as mentors, speakers and members of the Commission.",
    receives: "A concrete way to bring their research to young people.",
  },
  {
    who: "Students",
    brings: "Time, ideas and teamwork on a project.",
    receives: "A free programme, mentors to turn to, and the chance to present on stage in December.",
  },
];

const CYCLE = [
  { title: "The fields are set", text: "The Foundation and its researchers define the programme and its fields for the year." },
  { title: "Members propose", text: "Member companies choose a field and propose projects. The Foundation approves them." },
  { title: "Students work in teams", text: "Mentors guide the teams, and the Commission evaluates the projects." },
  { title: "December on stage", text: "The best projects are presented in public, and the results shape the next edition." },
];

const COLLABORATIONS = [
  {
    title: "Stay in touch",
    text: "Follow the work through events, publications and the people behind them, before deciding whether there is something to do together.",
    needs: "No agreement, and nothing owed on either side.",
  },
  {
    title: "Work on one problem",
    text: "A defined piece of work with a stated question, a scope, a timeline and named people on both sides.",
    needs: "A written agreement covering IP and authorship, signed before the work starts.",
  },
  {
    title: "Work across programmes",
    text: "A standing relationship spanning more than one programme, usually with joint funding applications.",
    needs: "A written agreement, and a shared way of deciding what to take on.",
  },
];

export default function PartnerWithUs() {
  return (
    <div className={s.page}>
      <Navbar />
      <main>
        <PageHero
          eyebrow="Member companies and partners"
          title="Bring your field closer to young people"
          lead="Member companies support the Foundation and give students real questions from the life sciences to work on. For students, taking part stays free."
          photo={PHOTOS.panel}
        >
          <Link href={CONTACT} className={s.btn}>
            Talk to us about membership
          </Link>
          <a href="#collaborations" className={s.btnLine}>
            Research collaborations
          </a>
        </PageHero>

        <section className={s.band} id="membership">
          <div className={s.wrap}>
            <Reveal className={s.split}>
              <h2 className={s.h2}>What each side brings, and what it receives</h2>
              <p className={s.lead}>
                The Foundation brings together three groups that need one another: students looking for a concrete way
                into the life sciences, researchers with knowledge and method, and companies that want to contribute to
                the growth of young people in their field.
              </p>
            </Reveal>
            <table className={s.exchange}>
              <thead>
                <tr>
                  <th scope="col">Who</th>
                  <th scope="col">What they bring</th>
                  <th scope="col">What they receive</th>
                </tr>
              </thead>
              <tbody>
                {EXCHANGE.map((e) => (
                  <tr key={e.who}>
                    <th scope="row">{e.who}</th>
                    <td data-label="What they bring">{e.brings}</td>
                    <td data-label="What they receive">{e.receives}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className={s.bandDark} id="guarantees">
          <div className={s.wrap}>
            <Reveal className={s.split}>
              <h2 className={s.h2}>Four guarantees for schools and families</h2>
              <p className={s.lead}>
                Every member company accepts them. They are what makes the programme credible for the people it is made
                for.
              </p>
            </Reveal>
            <Guarantees />
          </div>
        </section>

        <section className={s.band} id="process">
          <div className={s.wrap}>
            <h2 className={s.h2}>One cycle, every year</h2>
            <ol className={s.columns}>
              {CYCLE.map((c, i) => (
                <li key={c.title} className={s.column}>
                  <h3 className={s.h3}>
                    {i + 1}. {c.title}
                  </h3>
                  <p>{c.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className={s.bandSoft} id="members">
          <div className={s.wrap}>
            <div className={s.split}>
              <h2 className={s.h2}>Our first members</h2>
              <p className={s.lead}>
                Two companies joined the Foundation in May 2026. Membership levels and fees are being finalised, and we
                share them with each company when it gets in touch.
              </p>
            </div>
            <ul className={`${s.columns} ${s.columnsTwo}`}>
              <li className={`${s.column} ${s.columnPlain}`}>
                <h3 className={s.h3}>Priver</h3>
                <p>Industrial systems, in Carosino (Taranto), active since 1982.</p>
                <div className={s.columnFoot}>
                  <Link href="/articles/news-priver-joins-2026" className={s.link}>
                    Why Priver joined
                  </Link>
                </div>
              </li>
              <li className={`${s.column} ${s.columnPlain}`}>
                <h3 className={s.h3}>Predict Healthcare</h3>
                <p>In-vivo diagnostics and medical imaging, in Bari.</p>
                <div className={s.columnFoot}>
                  <Link href="/articles/news-predict-healthcare-joins-2026" className={s.link}>
                    Why Predict Healthcare joined
                  </Link>
                </div>
              </li>
            </ul>
          </div>
        </section>

        <section className={s.band} id="collaborations">
          <div className={s.wrap}>
            <div className={s.split}>
              <h2 className={s.h2}>Research and institutional collaborations</h2>
              <p className={s.lead}>
                Hospitals, universities, research centres and public bodies also work with us. A collaboration takes one
                of three shapes. They are not levels, and nothing here is bought: the right one depends on the question
                you bring.
              </p>
            </div>
            <ul className={`${s.columns} ${s.columnsThree}`}>
              {COLLABORATIONS.map((c) => (
                <li key={c.title} className={`${s.column} ${s.columnPlain}`}>
                  <h3 className={s.h3}>{c.title}</h3>
                  <p>{c.text}</p>
                  <div className={s.columnFoot}>
                    <p>
                      <strong style={{ color: "var(--ink)" }}>What it needs:</strong> {c.needs}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={s.bandSlate} id="contact">
          <div className={`${s.wrap} ${s.split}`}>
            <h2 className={s.h2}>Start with a conversation</h2>
            <div>
              <p className={s.lead}>
                Tell us about your company and the part of the life sciences you work in. We will explain how membership
                works and what the next edition could look like together.
              </p>
              <div className={s.actions}>
                <Link href={CONTACT} className={s.btn}>
                  Contact us about membership
                </Link>
                <Link href="/join-us#apply" className={s.btnLine}>
                  Go to the application form
                </Link>
              </div>
              <p className={s.small} style={{ marginTop: 22 }}>
                Or write to{" "}
                <a href="mailto:partners@bioergotech.org" className={s.link}>
                  partners@bioergotech.org
                </a>
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
