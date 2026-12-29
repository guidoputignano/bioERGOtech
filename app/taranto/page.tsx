import Link from "next/link";
import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import r from "@/app/ribbon.module.css";

export const metadata: Metadata = {
  title: { absolute: "Taranto Hub | bioERGOtech Foundation in Southern Italy" },
  description:
    "Fondazione bioERGOtech ETS is rooted in Taranto, Puglia. Free student training in biotechnology and AI, research collaborations, and local ecosystem building.",
  alternates: { canonical: "/taranto" },
};

const TARANTO_STATS = [
  { num: "1,200+", label: "Participants at Taranto Biotech Days 2024" },
  { num: "10", label: "Finalist school projects presented on stage in December 2026" },
  { num: "9", label: "Startups pitched at the inaugural BioShot, 4 awarded" },
  { num: "2025", label: "Fondazione bioERGOtech ETS established in Taranto" },
] as const;

const TARANTO_RIBBON = [
  { src: "/assets/images/home-ribbon/01-castle-sea.webp", tone: "color" },
  { src: "/assets/images/home-ribbon/04-ponte-girevole.webp", tone: "color" },
  { src: "/assets/images/home-ribbon/08-cloister-students.webp", tone: "mid" },
  { src: "/assets/images/home-ribbon/12-castle-walk.webp", tone: "teal" },
  { src: "/assets/images/home-ribbon/18-castle-bridge.webp", tone: "teal" },
] as const;

export default function Taranto() {
  return (
    <div className={r.surface}>
      <Navbar />

      <main>
        <section className={r.hero}>
          <div className={r.wrap}>
            <div className={r.splitCenter}>
              <div>
                <h1 className={r.h1}>Taranto is where we work.</h1>
                <p className={r.lead} style={{ marginTop: 24 }}>
                  Fondazione bioERGOtech ETS was established in Taranto on 12 April 2025. Here we
                  run free biotechnology and AI programmes with local upper-secondary schools, host
                  research gatherings, and connect Southern Italy with international partners.
                </p>
                <div className={r.actions} style={{ marginTop: 32 }}>
                  <Link href="/eventi/vivere-piu-a-lungo/licei" className={r.cta}>
                    <span>School programme</span>
                    <span className={r.ctaArrow} aria-hidden="true">
                      <svg viewBox="0 0 20 20" fill="none">
                        <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" />
                      </svg>
                    </span>
                  </Link>
                  <Link href="/contact" className={r.altLink}>
                    Contact the Taranto team
                  </Link>
                </div>
              </div>

              <div className={r.photoFrame} style={{ aspectRatio: "3 / 2" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/images/home-ribbon/04-ponte-girevole-md.webp"
                  alt="Ponte Girevole in Taranto, Puglia"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Verified Figures */}
        <section className={r.bandDark}>
          <div className={r.wrap}>
            <div className={r.cols4}>
              {TARANTO_STATS.map((item) => (
                <div key={item.label} className={r.ruleItemDark}>
                  <span className={r.statNumDark}>{item.num}</span>
                  <span className={r.metaDark} style={{ lineHeight: 1.45 }}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Story & Ecosystem */}
        <section className={r.band}>
          <div className={r.wrap}>
            <div className={r.splitReverse}>
              <div className={r.photoFrame} style={{ aspectRatio: "3 / 2" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/images/home-ribbon/19-auditorium-wide-lg.webp"
                  alt="School students gathered at Taranto Biotech Days"
                  loading="lazy"
                />
              </div>

              <div>
                <h2 className={r.h2}>From heavy industry to scientific training.</h2>
                <p className={r.prose} style={{ marginTop: 22 }}>
                  Taranto is best known for its industrial past. Our work starts from practical
                  steps on the ground: teaching upper-secondary and university students to build
                  digital scientists, connecting local companies such as Priver (Carosino) and
                  Predict Healthcare (Bari) with research networks, and bringing international
                  scientists to speak in the city.
                </p>
                <p className={r.prose} style={{ marginTop: 16 }}>
                  In October 2024, the Taranto Biotech Days brought together over 1,200 participants
                  with speakers from Stanford, ETH Zurich and EPFL. On 10 and 11 December 2026,
                  Vivere più a lungo put ten finalist school projects on stage at PalaMazzola.
                </p>
                <div className={r.actions} style={{ marginTop: 28 }}>
                  <Link href="/eventi/vivere-piu-a-lungo" className={r.altLink}>
                    Vivere più a lungo 2026 recap
                  </Link>
                  <Link href="/partner-with-us" className={r.altLink}>
                    Partner with us
                  </Link>
                  <Link href="/build-with-us" className={r.altLink}>
                    Build with us
                  </Link>
                </div>
              </div>
            </div>

            <div className={r.ribbonStrip} style={{ marginTop: 72 }} aria-hidden="true">
              {TARANTO_RIBBON.map((tile) => (
                <div
                  key={tile.src}
                  className={`${r.ribbonStripTile} ${
                    tile.tone === "teal"
                      ? r.ribbonStripTeal
                      : tile.tone === "mid"
                        ? r.ribbonStripMid
                        : ""
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={tile.src} alt="" loading="lazy" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Closing */}
        <section className={r.bandMist}>
          <div className={r.wrap}>
            <div className={r.headerRow}>
              <div>
                <h2 className={r.h2}>Visit or collaborate in Taranto.</h2>
                <p className={r.lead} style={{ marginTop: 16 }}>
                  Via Ciro Giovinazzi 70, 74123 Taranto, Italy.
                </p>
              </div>
              <div className={r.actions}>
                <Link href="/contact" className={r.cta}>
                  <span>Write to us</span>
                  <span className={r.ctaArrow} aria-hidden="true">
                    <svg viewBox="0 0 20 20" fill="none">
                      <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </span>
                </Link>
                <a href="mailto:info@bioergotech.org" className={r.altLink}>
                  info@bioergotech.org
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
