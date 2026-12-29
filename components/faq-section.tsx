/**
 * Homepage FAQ section with FAQPage structured data.
 *
 * The visible accordion and the JSON-LD are generated from the same FAQS
 * array, so the structured data always matches the on-page content (a Google
 * requirement for FAQ rich results). Answers target what a student, a parent,
 * a school, a researcher or a company asks first.
 */
import { Display } from "@/components/site/display";
import s from "@/components/site/editorial.module.css";

const EVENTO = "/eventi/vivere-piu-a-lungo";

const FAQS: { q: string; a: string }[] = [
  {
    q: "What does the bioERGOtech Foundation do?",
    a: `It is a non-profit foundation that supports the life sciences, starting with the next generation. Students work in teams on hands-on projects in biotechnology and the life sciences, alongside researchers and companies. Read more <a href="/about-us">about us</a>.`,
  },
  {
    q: "Is it really free for students?",
    a: "Yes. The programmes, the online course, the talks with experts and the December event are free for students and schools.",
  },
  {
    q: "Who can take part?",
    a: `High-school students take part through their school (<a href="${EVENTO}/licei">school programme</a>) and university students apply directly (<a href="${EVENTO}/universita">university track</a>). Any student can also follow the free <a href="/courses/agentic-ai">online course</a>. No prior experience is required.`,
  },
  {
    q: "Is the Foundation active only in Taranto?",
    a: `No. The Foundation was established in Taranto in 2025, and its mission covers all of Italy. The first school edition, in 2026, involved schools in Taranto and its province. In 2027 a national <a href="/ambassadors">Ambassador Network</a> will bring the programmes to more regions, ahead of European expansion.`,
  },
  {
    q: "What is the role of artificial intelligence?",
    a: "It is one of the tools students and researchers work with, together with an open discussion of its limits and its ethics. The subject of the projects is the life sciences.",
  },
  {
    q: "How can a company take part?",
    a: `By becoming a member. Member companies support the Foundation and can propose formative challenges close to their own field in the life sciences. The Foundation approves every proposal, and members receive no student data. See <a href="/partner-with-us">how membership works</a>.`,
  },
  {
    q: "I am a researcher or a teacher. How can I help?",
    a: `You can mentor a team, give a talk, sit on the Commission that evaluates the projects, or represent the Foundation in your region as an <a href="/ambassadors">Ambassador</a>. <a href="/contact">Write to us</a> and tell us what you would like to do.`,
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
    <section className={s.band} id="faq">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className={`${s.wrap} ${s.split}`}>
        <div className={s.sticky}>
          <Display text="Questions we are *often asked*." className={s.h2Small} />
        </div>
        <div className={s.faq}>
          {FAQS.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <div className={s.faqAnswer} dangerouslySetInnerHTML={{ __html: f.a }} />
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
