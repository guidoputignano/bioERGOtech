import { ChevronDown } from "lucide-react";

/**
 * Homepage FAQ section with FAQPage structured data.
 *
 * The visible accordion and the JSON-LD are generated from the same FAQS
 * array so structured data always matches on-page content.
 */
const LINK = "color:#00665F;font-weight:600;text-decoration:underline;text-underline-offset:3px";
const EVENTO = "/eventi/vivere-piu-a-lungo";

const FAQS: { q: string; a: string }[] = [
  {
    q: "What is the bioERGOtech Foundation?",
    a: `Fondazione bioERGOtech ETS is a non-profit life-sciences research foundation based in Taranto, Italy. Our name states our starting point: bio, ergo, tech. Biology, therefore technology. We support researchers and strengthen the life-sciences ecosystem, and right now our primary active programmes are free education and training for high-school and university students.`,
  },
  {
    q: "What is a digital scientist?",
    a: "A digital scientist is an AI agent that takes on part of a scientist's work: reading papers and data, running an analysis or check, and explaining its findings and uncertainty in plain language. A human expert always remains responsible for the decision. In our programmes, students design, build, and test one around a real question in health, sport, or longevity.",
  },
  {
    q: "Who can join the student programmes?",
    a: `Any high-school student can enrol in the free online <a href="/courses/agentic-ai" style="${LINK}">10-week Agentic AI course</a> with no prior coding experience required. Upper-secondary students in Taranto and its province take part through their school in the <a href="${EVENTO}/licei" style="${LINK}">school programme</a>, and university students can follow the <a href="${EVENTO}/universita" style="${LINK}">university track</a>.`,
  },
  {
    q: "How much do the programmes cost?",
    a: "Nothing. The online Agentic AI course, the Taranto school programme, the university track, the expert talks, and our public events are free for students, teachers, and families.",
  },
  {
    q: "What happened at the December 2026 event in Taranto?",
    a: `<a href="${EVENTO}" style="${LINK}">Vivere più a lungo: sport e intelligenza artificiale</a> took place on 10 and 11 December 2026 at PalaMazzola and Teatro Fusco in Taranto. Ten finalist high-school teams presented their projects on stage alongside athletes, clinicians, and researchers. Registrations are now closed, and the full programme remains available in the event archive.`,
  },
  {
    q: "I am a researcher, clinician, or organisation. How can I collaborate?",
    a: `You can mentor a student team, evaluate projects on a committee, give an online talk, collaborate on one of our <a href="/programmes" style="${LINK}">research programmes</a>, or explore funding options through our <a href="/navigator" style="${LINK}">Grant and Funding Navigator</a>. Write to <a href="mailto:info@bioergotech.org" style="${LINK}">info@bioergotech.org</a> or visit our <a href="/partner-with-us" style="${LINK}">Partner With Us</a> page.`,
  },
];

export function FaqSection() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <section className="py-20 bg-[#F3EEE3] border-t border-[#DDD6C8]" id="faq">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="max-w-[1240px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4">
            <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-3">
              Reference · Questions
            </p>
            <h2 className="font-serif text-[2rem] sm:text-[2.4rem] font-medium text-[#171714] leading-[1.12] tracking-tight mb-4">
              Frequently asked questions
            </h2>
            <p className="text-[0.95rem] text-[#525049] leading-relaxed">
              Practical answers for students, teachers, parents, and researchers
              considering our programmes.
            </p>
          </div>

          <div className="lg:col-span-8 border-t border-[#DDD6C8]">
            {FAQS.map((f, index) => (
              <details
                key={f.q}
                className="group border-b border-[#DDD6C8]"
              >
                <summary className="flex items-start justify-between gap-4 cursor-pointer list-none py-5 text-left [&::-webkit-details-marker]:hidden">
                  <div className="flex items-baseline gap-4">
                    <span className="font-mono text-[0.72rem] text-[#6E6B62] shrink-0">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="font-serif text-[1.18rem] font-medium text-[#171714] group-hover:text-[#00665F] transition-colors">
                      {f.q}
                    </span>
                  </div>
                  <ChevronDown
                    className="w-4 h-4 text-[#00665F] shrink-0 mt-1.5 transition-transform duration-200 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <div
                  className="pl-9 pb-6 pr-6 text-[0.95rem] text-[#525049] leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: f.a }}
                />
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
