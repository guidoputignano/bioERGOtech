/**
 * Core institutional copy shared by the homepage and About page.
 *
 * Every fact here is sourced in the repository: founding as an ETS on
 * 12 April 2025 (app/articles/newsletter-june-2026), Taranto Biotech
 * Days 2024 and the first BioShot (archived articles), the launch at
 * Montecitorio on 28 and 29 October 2025, the first members on 31 May
 * 2026, the published peer-reviewed record (lib/publications.ts), and
 * the December 2026 event in Taranto (app/eventi/vivere-piu-a-lungo).
 */

export const COPIA = {
  heroKicker: "Fondazione bioERGOtech ETS · Taranto, Italy",

  visionTitle: "Biology, therefore technology.",
  visionParagraphs: [
    "Fondazione bioERGOtech ETS is a non-profit life-sciences research foundation established in Taranto to support researchers and strengthen the life-sciences ecosystem. Our name states the order of work: bio, ergo, tech. Biology comes first; technology follows from real scientific and clinical questions.",
    "Today, our primary active work is educational. We run free training programmes for high-school and university students, teaching them to build and scrutinise digital scientists: AI agents that read literature, run structured checks, and explain uncertainty while a person stays in charge.",
    "Alongside student training, we pursue peer-reviewed research programmes, maintain an open Grant and Funding Navigator, and collaborate with clinicians, universities, and industry partners across Europe.",
  ],
  commitments: [
    {
      code: "01",
      title: "Free for students",
      text: "The 10-week online Agentic AI course, the Taranto school programme, the university track, expert talks, and public events are free of charge.",
    },
    {
      code: "02",
      title: "Students keep their work",
      text: "Everything a student builds in the Agentic AI course belongs to them. The Foundation does not claim intellectual property over student projects.",
    },
    {
      code: "03",
      title: "Measured scientific claims",
      text: "Every research programme states its actual stage, what it does not do, and what has not been established. Published work links directly to its DOI.",
    },
    {
      code: "04",
      title: "A person decides",
      text: "AI agents assist with reading, synthesis, and testing. Clinical, scientific, and coaching judgements remain with a human expert.",
    },
  ],

  storyTitle: "From three days in Taranto to a working foundation",
  storyIntro:
    "The Foundation grew out of the Taranto Biotech Days in 2024. Since then, each milestone has connected international research networks with students and institutions on the ground.",
  timeline: [
    {
      when: "October 2024",
      title: "Taranto Biotech Days",
      text: "Over 1,200 participants gathered in Taranto, with speakers from Stanford, ETH Zurich, and EPFL. Hundreds of school students joined BioNext, and 4 of 9 startups were awarded at BioShot.",
    },
    {
      when: "April 2025",
      title: "Foundation established",
      text: "Fondazione bioERGOtech ETS is formally founded in Taranto on 12 April 2025 as a non-profit participation foundation under the Italian Third Sector Code.",
    },
    {
      when: "October 2025",
      title: "Institutional launch in Rome",
      text: "On 28 and 29 October 2025, the Foundation is presented in the Sala della Regina at Palazzo Montecitorio in Rome.",
    },
    {
      when: "May 2026",
      title: "First ecosystem members join",
      text: "Priver of Carosino (Taranto), active in industrial systems since 1982, and Predict Healthcare of Bari, specialising in medical imaging, join as founding members.",
    },
    {
      when: "Autumn 2026",
      title: "Student training programmes expand",
      text: "Upper-secondary schools across Taranto and its province, university teams, and online learners join the free Agentic AI course, mentored projects, and expert talks.",
    },
    {
      when: "December 2026",
      title: "Students on stage at Vivere più a lungo",
      text: "On 10 and 11 December 2026, at PalaMazzola and Teatro Fusco in Taranto, ten finalist school teams presented their projects alongside athletes, physicians, and researchers.",
    },
  ],
} as const;

/** About page copy aligned with the homepage. */
export const COPIA_ABOUT = {
  metaTitle: "About bioERGOtech | A Life-Sciences Research Foundation in Taranto",
  metaDescription:
    "Fondazione bioERGOtech ETS is a non-profit life-sciences research foundation in Taranto, Italy. We support researchers and run free education programmes for high-school and university students.",
  heroTitle: "A life-sciences research foundation built around real questions and free student training.",
  heroIntro:
    "Fondazione bioERGOtech ETS was established in Taranto in April 2025 under the Italian Third Sector Code to support researchers and grow the life-sciences ecosystem. Right now, our main active work is educational: free programmes where high-school and university students design, build, and test AI agents for health, sport, and longevity.",
  howWeWorkLead:
    "We combine active educational programmes for students with peer-reviewed research collaborations and open ecosystem tools.",
  howWeWorkBullets: [
    {
      title: "Free training for students",
      text: "The 10-week online Agentic AI High School Innovation Program, the Taranto provincial school programme, the university research track, and online talks with practitioners.",
    },
    {
      title: "Mentorship and peer review",
      text: "Researchers, clinicians, and industry specialists mentor student teams, evaluate project submissions, and host public discussions around real scientific problems.",
    },
    {
      title: "Research and ecosystem support",
      text: "Published collaborative studies, research software artefacts documented with explicit regulatory boundaries, and the free Grant and Funding Navigator.",
    },
  ],
} as const;
