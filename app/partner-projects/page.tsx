import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Check, DoorOpen, FlaskConical, Trophy, UserRound } from "lucide-react";
import { JsonLd, breadcrumbs } from "@/components/json-ld";
import { EditorialPage } from "@/components/site/editorial-page";
import { Closing, SplitHero } from "@/components/site/inner";
import { Journey } from "@/components/site/journey";
import { LogoMarquee } from "@/components/site/logo-marquee";
import { PHOTOS } from "@/components/site/parts";
import { Rise } from "@/components/site/rise";
import s from "@/components/site/editorial.module.css";
import i from "@/components/site/inner.module.css";
import { PARTNER_PROJECTS, STATUS_LABELS, type PartnerProject } from "./content";
import { DRAWINGS } from "./drawings";
import p from "./partner-projects.module.css";

const TITLE = "Partner projects | bioERGOtech Foundation";
const DESCRIPTION = "Life-science challenges proposed by partners, approved by the Foundation and explored by student teams.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/partner-projects" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://www.bioergotech.org/partner-projects",
    images: [PHOTOS.bigScreen.src],
    type: "website",
  },
};

const PROPOSE = "/contact?subject=partner-project";

const STEPS = [
  { title: "Propose", text: "Share a question from your field." },
  { title: "Approve", text: "The Foundation checks its educational value and shapes the brief with you." },
  { title: "Build", text: "Student teams work on it with mentors." },
  { title: "Present", text: "Teams present their work. Our independent Commission evaluates it." },
];

const GIVES = [
  { icon: UserRound, title: "A person", text: "A named expert to answer questions." },
  { icon: FlaskConical, title: "Material", text: "Open or fully anonymised data, tools or samples." },
  { icon: Trophy, title: "A prize", text: "For the team or its school." },
  { icon: DoorOpen, title: "An opportunity", text: "A lab visit, or an internship for university students." },
];

const GOOD_FIT = [
  "In the life sciences",
  "Open to more than one answer",
  "Possible without confidential data",
  "Useful to learn from, even if it fails",
];

function ProjectCard({ project }: { project: PartnerProject }) {
  const Drawing = project.drawing && DRAWINGS[project.drawing];
  const { gives, partner } = project;
  return (
    <li className={p.card} id={project.slug}>
      <div className={p.top}>
        <div className={p.tags}>
          <span className={p.status}>{STATUS_LABELS[project.status]}</span>
          <span>{project.field}</span>
        </div>
        {Drawing && <Drawing />}
      </div>
      <div className={p.body}>
        <h3>{project.question}</h3>
        <dl className={p.facts}>
          <div>
            <dt>The problem</dt>
            <dd>{project.problem}</dd>
          </div>
          <div>
            <dt>What students build</dt>
            <dd>{project.build}</dd>
          </div>
        </dl>
        <h4>{partner ? "What the partner gives" : "What a partner could give"}</h4>
        <dl className={p.gives}>
          <div>
            <dt>Mentorship</dt>
            <dd>{gives.mentorship}</dd>
          </div>
          <div>
            <dt>Data</dt>
            <dd>{gives.data}</dd>
          </div>
          <div>
            <dt>Prize</dt>
            <dd>{gives.prize}</dd>
          </div>
          <div>
            <dt>Opportunity</dt>
            <dd>{gives.opportunity}</dd>
          </div>
        </dl>
        <details className={p.brief}>
          <summary>
            Read the brief<span className={i.srOnly}>: {project.question}</span>
          </summary>
          <dl>
            {project.brief.map((b) => (
              <div key={b.title}>
                <dt>{b.title}</dt>
                <dd>{b.text}</dd>
              </div>
            ))}
          </dl>
        </details>
      </div>
      {partner ? (
        <p className={p.partner}>
          <span>Supported by</span>
          {partner.logo ? <Image src={partner.logo.src} alt={partner.name} width={140} height={52} /> : <b>{partner.name}</b>}
        </p>
      ) : (
        <p className={`${p.partner} ${p.vacant}`}>
          <span>Partner</span>
          <b>Open to a partner</b>
        </p>
      )}
    </li>
  );
}

export default function PartnerProjectsPage() {
  return (
    <EditorialPage>
      <JsonLd data={breadcrumbs([{ name: "Partner projects", path: "/partner-projects" }])} />
      <SplitHero
        dark
        eyebrow="Partner projects"
        title="Real questions. *Student teams*."
        lead="Partners propose a life-science challenge. We approve it for what students will learn."
        photo={PHOTOS.bigScreen}
        focus="50% 60%"
        after={<p className={p.opening}>Company challenges open with the 2027 programme.</p>}
      >
        <Link href={PROPOSE} className={s.btn}>
          Propose a project
        </Link>
        <a href="#examples" className={s.btnLine}>
          See the examples
        </a>
      </SplitHero>

      <section className={s.bandSoft} id="examples">
        <div className={s.wrap}>
          <div className={i.head}>
            <h2 className={s.h2}>What a challenge looks like.</h2>
            <p>Two examples written by the Foundation. Neither has a partner yet.</p>
          </div>
          <Rise className={p.cards}>
            {PARTNER_PROJECTS.map((x) => (
              <ProjectCard key={x.slug} project={x} />
            ))}
          </Rise>
        </div>
      </section>

      <section className={s.band} id="journey">
        <div className={s.wrap}>
          <div className={i.head}>
            <h2 className={s.h2}>From your question to their stage.</h2>
          </div>
          <Journey steps={STEPS} photo={PHOTOS.hero} focus="50% 40%" />
        </div>
      </section>

      <section className={s.bandDark} id="support">
        <div className={s.wrap}>
          <div className={i.head}>
            <h2 className={s.h2}>Support students can use.</h2>
            <p>A partner can offer one or more.</p>
          </div>
          <Rise className={`${i.tiles} ${i.onDark}`}>
            {GIVES.map(({ icon: Icon, title, text }) => (
              <li key={title} className={i.tile}>
                <Icon size={38} strokeWidth={1.4} aria-hidden="true" />
                <h3 className={i.big}>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </Rise>
        </div>
      </section>

      <section className={s.band} id="good-fit">
        <div className={s.wrap}>
          <div className={p.fit}>
            <h2 className={s.h2}>A good challenge is...</h2>
            <Rise className={p.checks}>
              {GOOD_FIT.map((x) => (
                <li key={x}>
                  <Check size={26} strokeWidth={2.2} aria-hidden="true" />
                  {x}
                </li>
              ))}
            </Rise>
          </div>
          <p className={p.guarantee}>
            Student work is never commissioned. Partners receive no student data and never judge their own challenge.{" "}
            <Link href="/partner-with-us#guarantees" className={s.link}>
              Our four guarantees
            </Link>
          </p>
        </div>
      </section>

      <LogoMarquee
        title="Members and partners of the Foundation."
        note="The example challenges above are not linked to these organisations."
      />

      <Closing id="propose" title="What should students explore next?" photo={PHOTOS.seats} focus="50% 50%">
        <p className={s.lead}>Send us one question. We will help shape it.</p>
        <div className={s.actions}>
          <Link href={PROPOSE} className={s.btn}>
            Propose a project
          </Link>
          <Link href="/partner-with-us" className={s.btnLine}>
            How partnership works
          </Link>
        </div>
      </Closing>
    </EditorialPage>
  );
}
