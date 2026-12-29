/**
 * Core institutional copy shared across the site and About page.
 *
 * Every fact here is sourced in the repository: the founding as an ETS on
 * 12 April 2025 (app/articles/newsletter-june-2026), the Taranto Biotech
 * Days 2024 and the first BioShot (archived articles), the launch at
 * Palazzo Montecitorio on 28 and 29 October 2025, the first members on
 * 31 May 2026 (Priver and Predict Healthcare), the peer-reviewed record
 * (lib/publications.ts), and the December 2026 event in Taranto.
 */

export const COPIA = {
  heroKicker: "Fondazione bioERGOtech ETS, Taranto",

  visionTitle: "Biology, therefore technology.",
  visionParagraphs: [
    "Fondazione bioERGOtech ETS is a non-profit research foundation in Taranto supporting life sciences by helping researchers and growing the local ecosystem. Our name states the order of work: bio, ergo, tech. Biology comes first; technology follows from real scientific and clinical questions.",
    "Today most of our active work is educational. We run free programmes for high-school and university students, teaching them to build digital scientists: AI agents that read literature, run structured checks and explain uncertainty while a person stays in charge.",
  ],
  commitments: [
    {
      title: "Free for students",
      text: "The 10-week online Agentic AI course, the Taranto school programme, the university track and talks with experts are all free of charge.",
    },
    {
      title: "The work stays theirs",
      text: "What students build in the Agentic AI course belongs to them. The Foundation does not claim intellectual property over student projects.",
    },
    {
      title: "Measured scientific claims",
      text: "Every research programme states its actual stage, what it does not do and what has not been established. Published work links directly to its DOI.",
    },
    {
      title: "A person decides",
      text: "AI agents assist with reading, synthesis and testing. Clinical, scientific and coaching decisions remain with a human expert.",
    },
  ],

  storyTitle: "From three days in Taranto to a working foundation",
  storyIntro:
    "The Foundation grew out of the Taranto Biotech Days in October 2024. Since then, each step has linked international research networks with students and institutions on the ground.",
  timeline: [
    {
      when: "October 2024",
      title: "Taranto Biotech Days",
      text: "Over 1,200 participants gathered in Taranto, with speakers from Stanford, ETH Zurich and EPFL. Hundreds of school students joined BioNext. At the first BioShot, 4 of 9 startups were awarded.",
    },
    {
      when: "April 2025",
      title: "The Foundation is established",
      text: "Fondazione bioERGOtech ETS is founded in Taranto on 12 April 2025 as a non-profit participation foundation under the Italian Third Sector Code.",
    },
    {
      when: "October 2025",
      title: "Institutional launch in Rome",
      text: "On 28 and 29 October 2025, the Foundation is launched in the Sala della Regina at Palazzo Montecitorio in Rome.",
    },
    {
      when: "May 2026",
      title: "The first members join",
      text: "Priver of Carosino (Taranto), in industrial systems since 1982, and Predict Healthcare of Bari, in medical imaging, become the first founding members.",
    },
    {
      when: "September 2026",
      title: "University and school programmes open",
      text: "Free biotechnology and AI programmes run with SafesPro for upper-secondary schools in Taranto and its province and for university students, alongside online talks and the 10-week Agentic AI course.",
    },
    {
      when: "December 2026",
      title: "Students on stage in Taranto",
      text: "On 10 and 11 December 2026, ten finalist school teams presented their projects on stage at PalaMazzola during Vivere più a lungo, alongside researchers, physicians and athletes.",
    },
  ],
} as const;

/** About page copy aligned with the homepage. */
export const COPIA_ABOUT = {
  metaTitle: "About bioERGOtech | A Life-Sciences Research Foundation in Taranto",
  metaDescription:
    "Fondazione bioERGOtech ETS is a non-profit research foundation in Taranto, Italy. We support life-sciences researchers and run free training programmes for high-school and university students.",
  heroTitle: "A research foundation built around real questions and free student training.",
  heroIntro:
    "Fondazione bioERGOtech ETS was established in Taranto on 12 April 2025 under the Italian Third Sector Code. We support life-sciences researchers and grow the ecosystem around them. Today most of our work is educational: teaching students to build AI agents for health, sport and longevity, free of charge.",
  howWeWorkLead:
    "Our name sets the order of work: bio, ergo, tech. Biology, therefore technology.",
  howWeWorkBullets: [
    {
      title: "Free training for students",
      text: "The 10-week online Agentic AI course, our school programme in Taranto and its province with SafesPro, the university track and online talks with experts.",
    },
    {
      title: "Open support for researchers",
      text: "Six documented research programmes that state their exact stage and limits, peer-reviewed publications with direct DOIs, and our free Grant and Funding Navigator.",
    },
  ],
} as const;
