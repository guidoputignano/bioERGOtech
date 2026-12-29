import Link from "next/link";
import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import r from "@/app/ribbon.module.css";

export const metadata: Metadata = {
  title: "Articles and News",
  description:
    "Notes, interviews and institutional updates from Fondazione bioERGOtech ETS, from the Taranto Biotech Days 2024 to today.",
  alternates: { canonical: "/articles" },
};

const ARTICLES = [
  {
    slug: "news-hands-on-experience-gap-2026",
    img: "/assets/images/Home/Automation.webp",
    date: "July 4, 2026",
    title:
      "The Hands-On Experience Gap: Are Digital Scientists Replacing the Field Work Biotech Researchers Need?",
    desc: "Automation is moving into the biotech lab. Drawing on mathematician Alfio Quarteroni, we ask whether digital scientists risk replacing the hands-on experience young researchers need.",
    author: "bioERGOtech Foundation",
    readTime: "9 min read",
  },
  {
    slug: "newsletter-june-2026",
    img: "/assets/images/Home/Ecosystem.webp",
    date: "June 2026",
    title: "Founding Edition: A Foundation Is Born",
    desc: "The first newsletter of Fondazione bioERGOtech ETS: who we are, our work in Taranto and our first two members.",
    author: "bioERGOtech Foundation",
    readTime: "4 min read",
  },
  {
    slug: "news-predict-healthcare-joins-2026",
    img: "/assets/images/News/Predict/predict-welcome.webp",
    date: "May 31, 2026",
    title: "Predict Healthcare Joins the Foundation",
    desc: "The Apulian leader in in-vivo diagnostics and medical imaging joins the Foundation as one of its first founding members.",
    author: "bioERGOtech Foundation",
    readTime: "4 min read",
  },
  {
    slug: "news-priver-joins-2026",
    img: "/assets/images/News/Priver/priver-welcome.webp",
    date: "May 31, 2026",
    title: "Priver Joins the Foundation",
    desc: "The Taranto engineering company joins the Foundation as a founding member, bringing four decades of industrial automation and computing-infrastructure expertise.",
    author: "bioERGOtech Foundation",
    readTime: "5 min read",
  },
  {
    slug: "news-genogra-preseed-2026",
    img: "/assets/images/Home/News/Guido_Walter.webp",
    date: "February 16, 2026",
    title: "GenoGra Closes €1M Pre-Seed Round and Launches First Pangenomic Analysis Platform",
    desc: "The Italian startup targets the non-human market first before expanding into clinical genomics applications, taking a focused path into pangenomic analysis.",
    author: "bioERGOtech Foundation",
    readTime: "5 min read",
  },
  {
    slug: "launch-event",
    img: "/assets/images/launch_event/first_image.webp",
    date: "October 29, 2025",
    title: "bioERGOtech Launch Event: Innovation Summit Recap",
    desc: "The official launch of the Foundation in the Sala della Regina at Palazzo Montecitorio, Rome, on 28 and 29 October 2025.",
    author: "bioERGOtech Foundation",
    readTime: "6 min read",
  },
  {
    slug: "news-interview-guido-putignano-2025",
    img: "/assets/images/News/Interview-Guido-Putignano/Guido Putignano.jpg",
    date: "August 7, 2025",
    title: "Thinking Like a Researcher, Acting Like an Entrepreneur",
    desc: "A conversation with Guido Putignano on navigating academia and applied life-sciences work.",
    author: "Davide Galluzzo",
    readTime: "8 min read",
  },
  {
    slug: "news-lorenzo-tarricone-2025",
    img: "/assets/images/News/Lorenzo_Tarricone/IMG_28041.jpg",
    date: "July 23, 2025",
    title: "Lorenzo Tarricone: A Journey of Science, Innovation, and Dreams",
    desc: "The bridge between academic research and real-world impact.",
    author: "bioERGOtech Foundation",
    readTime: "7 min read",
  },
  {
    slug: "news-alessia-soru-2025",
    img: "/assets/images/Home/News/Alessia.webp",
    date: "June 4, 2025",
    title: "From Sardinian Dreams to Scientific Pursuit: The Academic Journey of Alessia Soru",
    desc: "How a young scientist explores connections between traditional medicine and modern technology in cancer research.",
    author: "Luca Fusar Bassini",
    readTime: "6 min read",
  },
  {
    slug: "news-cell-therapies-2024",
    img: "/assets/images/Home/News/News_celltherapies.webp",
    date: "December 19, 2024",
    title: "Cell Therapy Breakthroughs: Academic-Industry Collaboration",
    desc: "How the Taranto Biotech Days convened researchers and clinicians around cell therapy collaboration.",
    author: "bioERGOtech Foundation",
    readTime: "8 min read",
  },
  {
    slug: "news-project-to-product",
    img: "/assets/images/Home/News/product_pitch.webp",
    date: "November 20, 2024",
    title: "From Project to Product: BioShot Success Stories",
    desc: "Stories from the BioShot competition at the Taranto Biotech Days.",
    author: "bioERGOtech Foundation",
    readTime: "7 min read",
  },
  {
    slug: "news-bioshot-2024",
    img: "/assets/images/Home/News/beyond.webp",
    date: "November 10, 2024",
    title: "Beyond the Competition: How BioShot is Strengthening the Biotech Ecosystem of Southern Italy",
    desc: "The local impact of BioShot and the Taranto Biotech Days on regional life-sciences networks.",
    author: "bioERGOtech Foundation",
    readTime: "8 min read",
  },
  {
    slug: "bioshot-2024",
    img: "/assets/images/Home/News/beyond.webp",
    date: "December 2024",
    title: "BioShot 2024: The Full Story",
    desc: "Inside the inaugural startup competition held during the Taranto Biotech Days 2024.",
    author: "bioERGOtech Foundation",
    readTime: "8 min read",
  },
];

export default function Articles() {
  const [lead, ...rest] = ARTICLES;

  return (
    <div className={r.surface}>
      <Navbar />

      <main>
        <section className={r.heroCompact}>
          <div className={r.wrap}>
            <div className={r.headerRow}>
              <h1 className={r.h1}>Articles and news</h1>
              <p className={r.prose}>
                Essays, interviews and milestones from Fondazione bioERGOtech ETS, from the Taranto
                Biotech Days 2024 to today.
              </p>
            </div>
          </div>
        </section>

        {/* Lead article */}
        <section className={r.bandMist}>
          <div className={r.wrap}>
            <Link href={`/articles/${lead.slug}`} className={r.splitCenter}>
              <div className={r.photoFrame} style={{ aspectRatio: "16 / 10" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={lead.img} alt={lead.title} />
              </div>
              <div>
                <span style={{ fontSize: 14, fontWeight: 500, color: "#1A2332" }}>
                  {lead.date} · {lead.readTime}
                </span>
                <h2 className={r.h2} style={{ marginTop: 14 }}>
                  {lead.title}
                </h2>
                <p className={r.prose} style={{ marginTop: 18 }}>
                  {lead.desc}
                </p>
                <span className={r.altLink} style={{ display: "inline-block", marginTop: 24 }}>
                  Read article
                </span>
              </div>
            </Link>
          </div>
        </section>

        {/* Archive ledger */}
        <section className={r.band}>
          <div className={r.wrap}>
            <div className={r.ledger}>
              {rest.map((a) => (
                <Link
                  key={a.slug}
                  href={`/articles/${a.slug}`}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(12, minmax(0, 1fr))",
                    columnGap: 32,
                    alignItems: "baseline",
                    padding: "24px 0",
                    borderBottom: "1px solid #E8EDF3",
                  }}
                  className="articles-ledger-row"
                >
                  <div style={{ gridColumn: "1 / span 2" }}>
                    <span style={{ display: "block", fontSize: 14, fontWeight: 500, color: "#1A2332" }}>
                      {a.date}
                    </span>
                    <span className={r.meta} style={{ fontSize: 13 }}>
                      {a.readTime}
                    </span>
                  </div>
                  <span className={r.ledgerTitle} style={{ gridColumn: "3 / span 4", fontSize: 21 }}>
                    {a.title}
                  </span>
                  <span className={r.ledgerDesc} style={{ gridColumn: "7 / span 5" }}>
                    {a.desc}
                  </span>
                  <span className={r.ledgerArrow} style={{ gridColumn: "12 / span 1" }} aria-hidden="true">
                    →
                  </span>
                </Link>
              ))}
              <style>{`
                @media (max-width: 960px) {
                  .articles-ledger-row {
                    grid-template-columns: 1fr !important;
                    gap: 6px !important;
                  }
                  .articles-ledger-row > * {
                    grid-column: 1 / -1 !important;
                  }
                }
              `}</style>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
