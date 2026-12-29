import { Building2, Landmark, Microscope, School, UsersRound } from "lucide-react";
import { EditorialPage } from "@/components/site/editorial-page";
import { JsonLd, breadcrumbs } from "@/components/json-ld";
import { AmbassadorForm } from "@/components/site/ambassador-form";
import { NetworkMap } from "@/components/site/network-map";
import { SplitHero, Stats } from "@/components/site/inner";
import { Index, PHOTOS } from "@/components/site/parts";
import { Rise } from "@/components/site/rise";
import s from "@/components/site/editorial.module.css";
import i from "@/components/site/inner.module.css";
import { SITE } from "@/lib/home/copia";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

/*
 * The Ambassador Network. No Ambassador is named here: names are published
 * only with each person's explicit consent.
 */

const DESCRIPTION =
  "Represent the bioERGOtech Foundation in your region and connect schools, researchers and companies.";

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

const REASONS = [
  { value: "82", label: "student projects delivered in 2026" },
  { value: "20", label: "regions open to applications" },
];

const ROLE = [
  { icon: School, title: "Schools and universities", text: "Present free programmes and help teachers and departments join." },
  { icon: Microscope, title: "Researchers and mentors", text: "Find people to guide teams, give talks or join the Commission." },
  { icon: Building2, title: "Companies", text: "Introduce interested life-science companies. The Foundation manages agreements." },
  { icon: UsersRound, title: "Regional meetings", text: "Bring students, researchers and companies together in person." },
  { icon: Landmark, title: "Representation", text: "Be the Foundation's contact for local institutions and associations." },
];

const PROFILES = [
  "Researchers",
  "Teachers and school leaders",
  "Life-science professionals",
  "University staff",
  "Institutional representatives",
];

export default function Ambassadors() {
  return (
    <EditorialPage>
      <JsonLd data={breadcrumbs([{ name: "Ambassador Network", path: "/ambassadors" }])} />
      <SplitHero
        eyebrow="Ambassador Network · Italy and Europe"
        title="Represent the Foundation in *your region*."
        lead="Connect local schools, universities, researchers and companies."
        photo={PHOTOS.seats}
        focus="40% 60%"
      >
        <a href="#apply" className={s.btn}>
          Apply now
        </a>
        <a href="#regions" className={s.btnLine}>
          See the regions
        </a>
      </SplitHero>

      <section className={`${s.band} ${i.mint}`} id="why">
        <div className={`${s.wrap} ${i.why}`}>
          <div>
            <h2 className={s.h2}>National reach starts with local knowledge.</h2>
            <p className={s.lead}>You know the schools, labs and companies near you.</p>
          </div>
          <Stats items={REASONS} className={i.whyStats} />
        </div>
      </section>

      <section className={`${s.bandDark} ${s.bandDeep}`} id="regions">
        <div className={s.wrap}>
          <NetworkMap>
            <Index>The regions</Index>
            <h2 className={s.h2}>Twenty regions, open to applications.</h2>
            <p className={`${s.lead} ${i.under}`}>Pick yours. The form opens with it selected.</p>
          </NetworkMap>
          <div className={s.callout}>
            <h3 className={s.h2Small}>Next: regional chapters across Europe.</h3>
            <div>
              <p className={s.lead}>Italy provides the model. Interested in opening a chapter abroad?</p>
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
        <div className={s.wrap}>
          <div className={i.head}>
            <h2 className={s.h2}>What an Ambassador does.</h2>
          </div>
          <Rise className={`${i.tiles} ${i.tilesThree} ${i.tilesLight}`}>
            {ROLE.map((x) => (
              <li key={x.title} className={i.tile}>
                <x.icon size={40} strokeWidth={1.4} aria-hidden="true" />
                <h3 className={i.big}>{x.title}</h3>
                <p>{x.text}</p>
              </li>
            ))}
            <li className={i.tilePhoto}>
              <Image src={PHOTOS.president.src} alt={PHOTOS.president.alt} fill sizes="(max-width: 620px) 100vw, 420px" style={{ objectPosition: "72% 40%" }} />
            </li>
          </Rise>
        </div>
      </section>

      <section className={s.bandSoft} id="who">
        <div className={s.wrap}>
          <div className={i.head}>
            <h2 className={s.h2}>People who know their region.</h2>
            <p>Interest in the life sciences and an active local network matter most.</p>
          </div>
          <Rise className={i.whoList}>
            {PROFILES.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </Rise>
        </div>
      </section>

      <section className={s.band} id="apply">
        <div className={`${s.wrap} ${s.split}`}>
          <div className={s.sticky}>
            <h2 className={s.h2}>Apply to join the Network.</h2>
            <p className={`${s.lead} ${i.under}`}>The Foundation reads every application.</p>
            <p className={s.text}>
              Representing a company or institution? See{" "}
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
