import { EditorialPage } from "@/components/site/editorial-page";
import { JsonLd, breadcrumbs } from "@/components/json-ld";
import { AmbassadorForm } from "@/components/site/ambassador-form";
import { NetworkMap } from "@/components/site/network-map";
import { Index, Ledger, PageHero, PHOTOS, SectionHead } from "@/components/site/parts";
import s from "@/components/site/editorial.module.css";
import { SITE } from "@/lib/home/copia";
import Link from "next/link";
import type { Metadata } from "next";

/*
 * The Ambassador Network. No Ambassador is named here: names are published
 * only with each person's explicit consent.
 */

const DESCRIPTION =
  "Represent the bioERGOtech Foundation in your region. Ambassadors connect schools, universities, researchers and companies in the life sciences.";

export const metadata: Metadata = {
  title: "Ambassador Network",
  description: DESCRIPTION,
  alternates: { canonical: "/ambassadors" },
  openGraph: {
    title: "Ambassador Network | bioERGOtech Foundation",
    description: DESCRIPTION,
    url: "https://www.bioergotech.org/ambassadors",
    images: [SITE.ogImage],
  },
};

const ROLE = [
  {
    title: "Connect schools and universities",
    text: "Present the free programmes and help teachers and departments take part.",
  },
  {
    title: "Introduce researchers and mentors",
    text: "Find people who can guide a team, give a talk or join the Commission.",
  },
  {
    title: "Bring companies into contact",
    text: "Introduce life-science companies interested in membership. The Foundation manages every agreement.",
  },
  { title: "Organise regional meetings", text: "Help students, researchers and companies meet in person." },
  { title: "Represent the Foundation", text: "Act as its point of contact for local institutions and associations." },
];

const PROFILES = [
  { title: "Researchers", text: "Who want to share their field with schools and students nearby." },
  { title: "Educators", text: "Teachers and school leaders who know how a programme fits into the school year." },
  { title: "Life-science professionals", text: "In biotechnology, health care, industry or the public sector." },
  { title: "University staff", text: "Who can involve departments, laboratories and student groups." },
  { title: "Institutional representatives", text: "Who work with local authorities, associations or foundations." },
];

export default function Ambassadors() {
  return (
    <EditorialPage>
      <JsonLd data={breadcrumbs([{ name: "Ambassador Network", path: "/ambassadors" }])} />
      <PageHero
        eyebrow="Ambassador Network · Italy and Europe"
        title="Represent the Foundation in *your region*."
        lead="Ambassadors build the Foundation's regional chapters. They introduce its programmes to local schools and universities, and bring researchers and companies into the work."
        photo={PHOTOS.seats}
      >
        <a href="#apply" className={s.btn}>
          Apply to be an Ambassador
        </a>
        <a href="#regions" className={s.btnLine}>
          See the regions
        </a>
      </PageHero>

      <section className={s.bandSoft} id="why">
        <div className={s.wrap}>
          <SectionHead n="01" label="Why regions matter" title="National work depends on local knowledge.">
            <p className={s.lead}>
              Every region has its own schools, universities, laboratories and companies. An Ambassador knows them, and
              knows whom to call.
            </p>
            <p className={s.text}>
              In 2026 the first school edition brought 82 student projects to completion. Regional chapters will allow
              schools in other parts of Italy to take part, with someone nearby to support them.
            </p>
          </SectionHead>
        </div>
      </section>

      <section className={`${s.bandDark} ${s.bandDeep}`} id="regions">
        <div className={s.wrap}>
          <NetworkMap list>
            <Index n="02">The regions</Index>
            <h2 className={s.h2}>Twenty regions, open to applications.</h2>
            <div style={{ marginTop: 32 }}>
              <p className={s.lead}>
                Choose your region on the map or from the list. The application form will open with it already selected.
              </p>
            </div>
          </NetworkMap>
          <div className={s.callout}>
            <h2 className={s.h2Small}>The next chapters, in Europe.</h2>
            <div>
              <p className={s.text}>
                The Italian network will provide the model for chapters in other European countries. If you would like to
                help open one, we would be glad to hear from you.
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
            <h2 className={s.h2}>What an Ambassador does.</h2>
          </div>
          <Ledger items={ROLE} />
        </div>
      </section>

      <section className={s.bandSoft} id="who">
        <div className={`${s.wrap} ${s.split}`}>
          <div className={s.sticky}>
            <Index n="04">Who can apply</Index>
            <h2 className={s.h2}>People who know their region.</h2>
            <div style={{ marginTop: 32 }}>
              <p className={s.lead}>You need an interest in the life sciences and an active local network. Your profession matters less.</p>
            </div>
          </div>
          <ul className={s.nameList}>
            {PROFILES.map((p) => (
              <li key={p.title}>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={s.band} id="apply">
        <div className={`${s.wrap} ${s.split}`}>
          <div className={s.sticky}>
            <Index n="05">Apply</Index>
            <h2 className={s.h2}>Apply to join the Network.</h2>
            <p className={s.lead} style={{ marginTop: 32 }}>
              Tell us where you are, what you do and whom you could bring together. The Foundation reads every
              application.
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
