import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Articles and Dispatches",
  description:
    "Notes, interviews, and institutional updates from Fondazione bioERGOtech ETS, from the Taranto Biotech Days 2024 to today.",
  alternates: { canonical: "/articles" },
};

const articles = [
  {
    slug: "news-hands-on-experience-gap-2026",
    img: "/assets/images/Home/Automation.webp",
    date: "July 4, 2026",
    title:
      "The Hands-On Experience Gap: Are Digital Scientists Replacing the Field Work Biotech Researchers Need?",
    desc: "Automation is moving into the biotech lab. Drawing on mathematician Alfio Quarteroni, we ask whether digital scientists risk replacing the hands-on experience young researchers need to become true experts.",
    author: "bioERGOtech Foundation",
    readTime: "9 min read",
  },
  {
    slug: "newsletter-june-2026",
    img: "/assets/images/Home/Ecosystem.webp",
    date: "June 2026",
    title: "Founding Edition: A Foundation Is Born",
    desc: "The first newsletter of Fondazione bioERGOtech ETS: who we are, our work in Taranto, and our first two members.",
    author: "bioERGOtech Foundation",
    readTime: "4 min read",
  },
  {
    slug: "news-predict-healthcare-joins-2026",
    img: "/assets/images/News/Predict/predict-welcome.webp",
    date: "May 31, 2026",
    title: "Predict Healthcare Joins the Foundation",
    desc: "The Apulian leader in in-vivo diagnostics and medical imaging joins the Foundation as one of its first members, bringing clinical depth and imaging technology.",
    author: "bioERGOtech Foundation",
    readTime: "4 min read",
  },
  {
    slug: "news-priver-joins-2026",
    img: "/assets/images/News/Priver/priver-welcome.webp",
    date: "May 31, 2026",
    title: "Priver Joins the Foundation",
    desc: "The Taranto engineering company joins the Foundation as one of its first members, bringing four decades of motion control, fluid power, and computing-infrastructure expertise.",
    author: "bioERGOtech Foundation",
    readTime: "5 min read",
  },
  {
    slug: "news-genogra-preseed-2026",
    img: "/assets/images/Home/News/Guido_Walter.webp",
    date: "February 16, 2026",
    title:
      "GenoGra Closes €1M Pre-Seed Round and Launches First Pangenomic Analysis Platform",
    desc: "The Italian startup targets the non-human market first before expanding into clinical genomics applications, taking a focused path into pangenomic analysis.",
    author: "bioERGOtech Foundation",
    readTime: "5 min read",
  },
  {
    slug: "launch-event",
    img: "/assets/images/launch_event/first_image.webp",
    date: "October 29, 2025",
    title: "bioERGOtech Launch Event: Innovation Summit Recap",
    desc: "The official launch of the Foundation at the Sala della Regina, Palazzo Montecitorio, Rome, on 28 and 29 October 2025.",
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
    title:
      "From Sardinian Dreams to Scientific Pursuit: The Academic Journey of Alessia Soru",
    desc: "How a young scientist is exploring connections between traditional medicine and modern technology in cancer treatment.",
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
    title:
      "Beyond the Competition: How BioShot is Strengthening the Biotech Ecosystem of Southern Italy",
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
  const [lead, ...rest] = articles;

  return (
    <div className="bg-[#F3EEE3] text-[#171714] min-h-screen">
      <Navbar />

      <main>
        {/* Header */}
        <header className="pt-32 pb-14 border-b border-[#DDD6C8]">
          <div className="max-w-[1240px] mx-auto px-6">
            <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-4">
              Dispatches &amp; Interviews
            </p>
            <h1 className="font-serif text-[2.4rem] sm:text-[3.4rem] font-medium text-[#171714] leading-[1.08] tracking-tight mb-5">
              Articles and news
            </h1>
            <p className="text-[1.05rem] text-[#525049] max-w-2xl leading-relaxed m-0">
              Essays, interviews, and milestones from Fondazione bioERGOtech ETS, from
              the Taranto Biotech Days 2024 to today.
            </p>
          </div>
        </header>

        {/* Lead Essay */}
        <section className="py-12 bg-[#FAF7F0] border-b border-[#DDD6C8]">
          <div className="max-w-[1240px] mx-auto px-6">
            <Link
              href={`/articles/${lead.slug}`}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-white border border-[#DDD6C8] hover:border-[#00665F] rounded-[6px] overflow-hidden transition-colors no-underline"
            >
              <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-[340px]">
                <Image
                  src={lead.img}
                  alt={lead.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 600px"
                  className="object-cover"
                />
              </div>
              <div className="lg:col-span-6 p-7 sm:p-9 flex flex-col justify-center">
                <div className="flex items-center gap-3 font-mono text-[0.72rem] uppercase tracking-[0.06em] text-[#A33A20] mb-3">
                  <span>{lead.date}</span>
                  <span className="text-[#C6BEB0]">·</span>
                  <span className="text-[#6E6B62]">{lead.readTime}</span>
                </div>
                <h2 className="font-serif text-[1.75rem] sm:text-[2.1rem] font-medium text-[#171714] leading-[1.18] mb-4">
                  {lead.title}
                </h2>
                <p className="text-[0.96rem] text-[#525049] leading-relaxed mb-6">
                  {lead.desc}
                </p>
                <div className="flex items-center justify-between pt-4 border-t border-[#E6E0D3]">
                  <span className="text-[0.84rem] text-[#6E6B62]">By {lead.author}</span>
                  <span className="inline-flex items-center gap-1.5 text-[0.88rem] font-semibold text-[#00665F]">
                    <span>Read essay</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </Link>
          </div>
        </section>

        {/* Archive Grid */}
        <section className="py-16 bg-[#F3EEE3]">
          <div className="max-w-[1240px] mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rest.map((a) => (
                <article
                  key={a.slug}
                  className="bg-white border border-[#DDD6C8] hover:border-[#00665F] rounded-[6px] overflow-hidden flex flex-col transition-colors"
                >
                  <Link href={`/articles/${a.slug}`} className="relative w-full h-52 block border-b border-[#E6E0D3]">
                    <Image
                      src={a.img}
                      alt={a.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                    />
                  </Link>
                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex items-center gap-2.5 font-mono text-[0.7rem] uppercase tracking-[0.06em] mb-3">
                      <span className="text-[#A33A20]">{a.date}</span>
                      <span className="text-[#C6BEB0]">·</span>
                      <span className="text-[#6E6B62]">{a.readTime}</span>
                    </div>
                    <h2 className="font-serif text-[1.3rem] font-medium text-[#171714] leading-snug mb-2.5">
                      <Link href={`/articles/${a.slug}`} className="hover:text-[#00665F] transition-colors">
                        {a.title}
                      </Link>
                    </h2>
                    <p className="text-[0.9rem] text-[#525049] leading-relaxed mb-5 flex-1">
                      {a.desc}
                    </p>
                    <div className="flex items-center justify-between pt-4 border-t border-[#E6E0D3] mt-auto">
                      <span className="text-[0.8rem] text-[#6E6B62]">By {a.author}</span>
                      <Link
                        href={`/articles/${a.slug}`}
                        className="inline-flex items-center gap-1 font-semibold text-[0.84rem] text-[#00665F] hover:underline"
                      >
                        <span>Read</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
