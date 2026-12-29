import { EditorialPage } from "@/components/site/editorial-page";
import { Guarantees, Index, Ledger, MemberLogo, PageHero, PHOTOS, SectionHead } from "@/components/site/parts";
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
    "Become a member company of the bioERGOtech Foundation: support its work in the life sciences, propose challenges from your field, and rely on four clear guarantees.",
  alternates: { canonical: "/partner-with-us" },
};

const CONTACT = "/contact?subject=member-company";

const EXCHANGE = [
  {
    who: "Member companies",
    brings: "Support for the Foundation, professional expertise and ideas for challenges.",
    receives: "A choice among the programme's fields, and the opportunity to propose projects and give lessons.",
  },
  {
    who: "Researchers and universities",
    brings: "Knowledge and method, as mentors, speakers or members of the Commission.",
    receives: "A practical way to share their field with schools and university students.",
  },
  {
    who: "Students",
    brings: "Time, ideas and a willingness to work in a team.",
    receives: "Free online lessons, guidance from mentors and the chance to present in December.",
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
    <EditorialPage>
      <PageHero
        eyebrow="Member companies and partners"
        title="Give students a real question from *your field*."
        lead="Member companies support the Foundation and propose challenges they know from their own fields in the life sciences. The Foundation approves each one for its educational value."
        photo={PHOTOS.panel}
      >
        <Link href={CONTACT} className={s.btn}>
          Talk to us about membership
        </Link>
        <a href="#collaborations" className={s.btnLine}>
          Research collaborations
        </a>
      </PageHero>

      <section className={s.bandSoft} id="membership">
        <div className={s.wrap}>
          <SectionHead n="01" label="The exchange" title="What each side brings, and what it receives.">
            <p className={s.lead}>
              Students, researchers and companies each contribute something different, and each receives something in
              return. Company challenges open with the 2027 programme.
            </p>
          </SectionHead>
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
          <SectionHead n="02" label="Governance" title="Four guarantees for schools and families.">
            <p className={s.lead}>
              These rules apply to every member company and every programme.
            </p>
          </SectionHead>
          <div className={s.spaced}>
            <Guarantees />
          </div>
        </div>
      </section>

      <section className={s.band} id="process">
        <div className={s.wrap}>
          <Index n="03">The year</Index>
          <h2 className={s.h2}>One cycle, every year.</h2>
          <ol className={s.steps}>
            {CYCLE.map((c, i) => (
              <li key={c.title} className={s.step}>
                <span>Step {i + 1}</span>
                <h3 className={s.h3}>{c.title}</h3>
                <p>{c.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={s.bandSoft} id="members">
        <div className={s.wrap}>
          <SectionHead n="04" label="Members" title="Our first members.">
            <p className={s.lead}>
              Two companies joined the Foundation in May 2026. Membership levels and fees are being finalised, and we
              share them with each company when it gets in touch.
            </p>
          </SectionHead>
          <ul className={s.members}>
            <li className={s.member}>
              <MemberLogo name="Priver" />
              <h3>Priver</h3>
              <p>Industrial systems, in Carosino (Taranto), active since 1982.</p>
              <Link href="/articles/news-priver-joins-2026" className={s.link}>
                Why Priver joined
              </Link>
            </li>
            <li className={s.member}>
              <MemberLogo name="Predict Healthcare" />
              <h3>Predict Healthcare</h3>
              <p>In-vivo diagnostics and medical imaging, in Bari.</p>
              <Link href="/articles/news-predict-healthcare-joins-2026" className={s.link}>
                Why Predict Healthcare joined
              </Link>
            </li>
          </ul>
        </div>
      </section>

      <section className={s.band} id="collaborations">
        <div className={`${s.wrap} ${s.split}`}>
          <div className={s.sticky}>
            <Index n="05">Collaborations</Index>
            <h2 className={s.h2}>Research and institutional work.</h2>
            <div style={{ marginTop: 32 }}>
              <p className={s.lead}>
                Hospitals, universities, research centres and public bodies also work with us. A collaboration takes one
                of three shapes. They are not levels, and nothing here is bought: the right one depends on the question
                you bring.
              </p>
            </div>
          </div>
          <Ledger
            items={COLLABORATIONS.map((c) => ({
              title: c.title,
              text: (
                <>
                  <p>{c.text}</p>
                  <p>
                    <strong style={{ color: "var(--slate)" }}>What it needs:</strong> {c.needs}
                  </p>
                </>
              ),
            }))}
          />
        </div>
      </section>

      <section className={s.bandDark} id="contact">
        <div className={s.wrap}>
          <div className={s.head}>
            <h2 className={s.h2}>Start with a conversation.</h2>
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
        </div>
      </section>
    </EditorialPage>
  );
}
