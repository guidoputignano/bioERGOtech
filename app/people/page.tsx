import Link from "next/link";
import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { PEOPLE } from "./people";
import { publicationsFor } from "@/lib/publications";
import r from "@/app/ribbon.module.css";

export const metadata: Metadata = {
  title: "People: principal investigators at the bioERGOtech Foundation",
  description:
    "The people who lead research at the bioERGOtech Foundation, what each works on, and what they have published.",
  alternates: { canonical: "/people" },
};

export default function PeoplePage() {
  return (
    <div className={r.surface}>
      <Navbar />

      <main>
        <section className={r.heroCompact}>
          <div className={r.wrap}>
            <div className={r.headerRow}>
              <h1 className={r.h1}>People</h1>
              <p className={r.prose}>
                Principal investigators, what each works on and what they have published. The
                Foundation&apos;s board, advisors and wider team are listed on{" "}
                <Link href="/about-us#team" className={r.altLink}>
                  About us
                </Link>
                .
              </p>
            </div>
          </div>
        </section>

        <section className={r.band}>
          <div className={r.wrap}>
            <div className={r.cols3}>
              {PEOPLE.map((p) => {
                const count = publicationsFor(p.slug).length;
                return (
                  <Link key={p.slug} href={`/people/${p.slug}`} className={r.ruleItem}>
                    <div style={{ width: 112, height: 112, overflow: "hidden", marginBottom: 10 }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.photo}
                        alt={`${p.name}, ${p.role}`}
                        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                      />
                    </div>
                    <h2 className={r.h3} style={{ fontSize: 26 }}>
                      {p.name}
                    </h2>
                    <span style={{ fontSize: 15, fontWeight: 500, color: "#1A2332" }}>{p.role}</span>
                    <p className={r.prose} style={{ fontSize: 15.5 }}>
                      {p.summary}
                    </p>
                    <span className={r.meta} style={{ marginTop: 6 }}>
                      {count} {count === 1 ? "publication" : "publications"} →
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
