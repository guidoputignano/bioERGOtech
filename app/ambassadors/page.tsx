import { EditorialPage } from "@/components/site/editorial-page";
import { JsonLd, breadcrumbs } from "@/components/json-ld";
import { Reveal } from "@/components/home/reveal";
import { AmbassadorForm } from "@/components/site/ambassador-form";
import { Display } from "@/components/site/display";
import { NetworkMap } from "@/components/site/network-map";
import { Arrow, Index, Ledger, PageHero, PHOTOS, SectionHead } from "@/components/site/parts";
import s from "@/components/site/editorial.module.css";
import Link from "next/link";
import type { Metadata } from "next";

/*
 * The Ambassador Network. No Ambassador is named here: names are published
 * only with each person's explicit consent.
 */

const DESCRIPTION =
  "Represent the bioERGOtech Foundation in your region. Ambassadors connect local schools, universities and researchers with free life-science programmes for students, across Italy and soon in Europe.";

export const metadata: Metadata = {
  title: "Ambassador Network",
  description: DESCRIPTION,
  alternates: { canonical: "/ambassadors" },
  openGraph: {
    title: "Ambassador Network | bioERGOtech Foundation",
    description: DESCRIPTION,
    url: "https://www.bioergotech.org/ambassadors",
    images: [{ url: "https://www.bioergotech.org/assets/images/og-foundation-2027.jpg", width: 1200, height: 630, alt: "bioERGOtech Foundation" }],
  },
};

const ROLE = [
  {
    title: "Connect schools and universities",
    text: "Introduce the free programmes to local schools and universities, and help teachers take the first step.",
  },
  {
    title: "Introduce researchers and mentors",
    text: "Bring in the people who can guide a team, give a talk or join the evaluation Commission.",
  },
  {
    title: "Build regional events",
    text: "Help create moments where students, researchers and companies in the region meet around the life sciences.",
  },
  {
    title: "Represent the Foundation",
    text: "Be the local voice of bioERGOtech with institutions, associations and the wider community.",
  },
];

const PROFILES = [
  { title: "Researchers", text: "Who want their work to reach young people in their own region." },
  { title: "Educators", text: "Teachers and school leaders who know what works in a classroom." },
  { title: "Life-science professionals", text: "From biotechnology, health care, industry and the public sector." },
  { title: "University leads", text: "Who can open departments, laboratories and student communities." },
  { title: "Institutional connectors", text: "People trusted by local authorities, associations and foundations." },
];

export default function Ambassadors() {
  return (
    <EditorialPage>
      <JsonLd data={breadcrumbs([{ name: "Ambassador Network", path: "/ambassadors" }])} />
      <PageHero
        eyebrow="National and European network"
        title="Represent bioERGOtech in *your region*."
        lead="Ambassadors bring free, hands-on life-science programmes to the students around them, by connecting the people and places they already know."
        photo={PHOTOS.seats}
      >
        <a href="#apply" className={s.btn}>
          Apply to be an Ambassador
          <Arrow />
        </a>
        <a href="#regions" className={s.btnLine}>
          See the regions
        </a>
      </PageHero>

      <section className={s.bandSoft} id="why">
        <div className={s.wrap}>
          <SectionHead n="01" label="Why it matters" title="From *2,800* to 20,000 students.">
            <p className={s.lead}>
              We have reached over 2,800 students so far. In 2027 the target is 20,000, in every part of Italy. A
              programme grows that far only when someone local carries it: a person who knows the schools, the
              laboratories and the people behind them.
            </p>
            <p className={s.text}>
              That is why the Network comes first. Regional Ambassadors in 2027 give the Foundation a presence across
              the country, and prepare the way for its expansion into Europe in 2028.
            </p>
          </SectionHead>
        </div>
      </section>

      <section className={s.bandDark} id="regions">
        <div className={s.wrap}>
          <NetworkMap list>
            <Index n="02">Ambassador Network 2027</Index>
            <Display text="Twenty regions, *all open*." />
            <Reveal delay={0.15} style={{ marginTop: 32 }}>
              <p className={s.lead}>
                Every regional chapter is welcoming Ambassadors. Choose yours to start an application with the region
                already filled in.
              </p>
            </Reveal>
          </NetworkMap>
          <div className={s.callout}>
            <Display text="*European* chapters, 2027 to 2028." className={s.h2Small} />
            <div>
              <p className={s.text}>
                The Italian network is the foundation for the European one. If you live or work in another European
                country and would like to help open a chapter there, we would like to hear from you now.
              </p>
              <p className={s.text}>
                <a href="#apply" className={s.link}>
                  Express your interest
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className={s.band} id="role">
        <div className={`${s.wrap} ${s.split}`}>
          <div className={s.sticky}>
            <Index n="03">The role</Index>
            <Display text="What an *Ambassador* does." />
          </div>
          <Ledger items={ROLE} />
        </div>
      </section>

      <section className={s.bandSoft} id="who">
        <div className={`${s.wrap} ${s.split}`}>
          <div className={s.sticky}>
            <Index n="04">Who can apply</Index>
            <Display text="A real connection with *your region*." />
            <Reveal delay={0.15} style={{ marginTop: 32 }}>
              <p className={s.lead}>What matters is knowing the place you come from, and an interest in the life sciences.</p>
            </Reveal>
          </div>
          <ul className={s.nameList}>
            {PROFILES.map((p) => (
              <Reveal key={p.title} as="li">
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className={s.band} id="apply">
        <div className={`${s.wrap} ${s.split}`}>
          <div className={s.sticky}>
            <Index n="05">Apply</Index>
            <Display text="Join the *Network*." />
            <p className={s.lead} style={{ marginTop: 32 }}>
              Tell us where you are and who you could bring together. The Foundation reads every application.
            </p>
            <p className={s.text} style={{ marginTop: 18 }}>
              Representing a company or an institution? See{" "}
              <Link href="/partner-with-us" className={s.link}>
                how to partner with us
              </Link>
              .
            </p>
          </div>
          <div className={s.sheet}>
            <AmbassadorForm />
          </div>
        </div>
      </section>
    </EditorialPage>
  );
}
