export type RibbonPhoto = {
  id: string;
  src: string;
  alt: string;
};

export const HERO_RIBBON_PHOTOS: RibbonPhoto[] = [
  { id: "01", src: "/assets/images/home-ribbon/01-castle-sea.webp", alt: "Castello Aragonese in Taranto across the sea" },
  { id: "02", src: "/assets/images/home-ribbon/02-bioshot-stage.webp", alt: "BioShot award winners on stage" },
  { id: "03", src: "/assets/images/home-ribbon/03-researcher-talk.webp", alt: "Researcher speaking at a Taranto session" },
  { id: "04", src: "/assets/images/home-ribbon/04-ponte-girevole.webp", alt: "Ponte Girevole in Taranto" },
  { id: "05", src: "/assets/images/home-ribbon/05-students-hall.webp", alt: "Students listening in the conference hall" },
  { id: "06", src: "/assets/images/home-ribbon/06-evening-courtyard.webp", alt: "Evening gathering in a Taranto courtyard" },
  { id: "07", src: "/assets/images/home-ribbon/07-panel-mic.webp", alt: "Panel speaker addressing the room" },
  { id: "08", src: "/assets/images/home-ribbon/08-cloister-students.webp", alt: "High-school students filling the cloister courtyard" },
  { id: "09", src: "/assets/images/home-ribbon/09-partners-table.webp", alt: "Researchers and partners meeting in Taranto" },
  { id: "10", src: "/assets/images/home-ribbon/10-mentor-circle.webp", alt: "Mentoring discussion with students" },
  { id: "11", src: "/assets/images/home-ribbon/11-audience-young.webp", alt: "Young participants during a scientific talk" },
  { id: "12", src: "/assets/images/home-ribbon/12-castle-walk.webp", alt: "Guests walking toward Castello Aragonese" },
  { id: "13", src: "/assets/images/home-ribbon/13-audience-close.webp", alt: "Students in an afternoon session" },
  { id: "14", src: "/assets/images/home-ribbon/14-stone-arch.webp", alt: "Stone passage in historic Taranto" },
  { id: "15", src: "/assets/images/home-ribbon/15-partners-unity.webp", alt: "Foundation partners in the courtyard" },
  { id: "16", src: "/assets/images/home-ribbon/16-partner-courtyard.webp", alt: "Partner networking event in Taranto" },
  { id: "17", src: "/assets/images/home-ribbon/17-taranto-piazza.webp", alt: "Walking through central Taranto" },
  { id: "18", src: "/assets/images/home-ribbon/18-castle-bridge.webp", alt: "Crossing the bridge to Castello Aragonese" },
  { id: "19", src: "/assets/images/home-ribbon/19-auditorium-wide.webp", alt: "School students in the main Taranto hall" },
  { id: "20", src: "/assets/images/home-ribbon/20-community-team.webp", alt: "Young team at Taranto Biotech Days" },
];

export const CLOSING_RIBBON_PHOTOS: RibbonPhoto[] = [
  HERO_RIBBON_PHOTOS[11],
  HERO_RIBBON_PHOTOS[7],
  HERO_RIBBON_PHOTOS[9],
  HERO_RIBBON_PHOTOS[2],
  HERO_RIBBON_PHOTOS[4],
  HERO_RIBBON_PHOTOS[18],
  HERO_RIBBON_PHOTOS[15],
  HERO_RIBBON_PHOTOS[0],
  HERO_RIBBON_PHOTOS[6],
  HERO_RIBBON_PHOTOS[19],
  HERO_RIBBON_PHOTOS[3],
  HERO_RIBBON_PHOTOS[17],
];

export type AudienceKey = "students" | "researchers" | "partners";

export type AudiencePhotoSlot =
  | "tl"
  | "bl"
  | "tr"
  | "br"
  | "ambTop"
  | "ambBottom"
  | "ambLeft"
  | "ambRight";

export type AudiencePhoto = {
  id: string;
  src: string;
  alt: string;
  /** Safe outer-perimeter slot, guaranteed clear of centre text at 1024-1920px. */
  slot: AudiencePhotoSlot;
  group: AudienceKey | "ambient";
};

export type AudienceItem = {
  key: AudienceKey;
  noun: string;
  predicate: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryLabel: string;
  secondaryHref: string;
};

export const AUDIENCES: AudienceItem[] = [
  {
    key: "students",
    noun: "Students",
    predicate: "learn for free.",
    description:
      "High-school and university students join our free 10-week Agentic AI course, school programmes in Taranto and online talks with experts. No prior coding is required, and what you build stays yours.",
    ctaLabel: "Start the free AI course",
    ctaHref: "/courses/agentic-ai",
    secondaryLabel: "See the school programme",
    secondaryHref: "/eventi/vivere-piu-a-lungo/licei",
  },
  {
    key: "researchers",
    noun: "Researchers",
    predicate: "get support.",
    description:
      "Researchers can mentor a student team, give a talk, join one of our research programmes or look for funding in our free Grant and Funding Navigator.",
    ctaLabel: "See the research programmes",
    ctaHref: "/programmes",
    secondaryLabel: "Open the Grant Navigator",
    secondaryHref: "/navigator",
  },
  {
    key: "partners",
    noun: "Partners",
    predicate: "grow the ecosystem.",
    description:
      "Hospitals, universities, schools and companies work with us on defined research questions, mentor student teams and help build a life-sciences ecosystem in Taranto.",
    ctaLabel: "Partner with us",
    ctaHref: "/partner-with-us",
    secondaryLabel: "Join the Foundation",
    secondaryHref: "/join-us",
  },
];

/**
 * Perimeter photo field for Section 2. Every audience group owns four corner
 * photographs locked strictly to outer edge slots (tl, bl, tr, br) so no tile
 * can ever intersect the centered copy at 1024, 1280, 1440 or 1920px.
 */
export const AUDIENCE_FIELD_PHOTOS: AudiencePhoto[] = [
  // Researchers (4 corner slots)
  {
    id: "res-1",
    src: "/assets/images/home-ribbon/12-castle-walk-md.webp",
    alt: "Researchers walking into Castello Aragonese in Taranto",
    slot: "tl",
    group: "researchers",
  },
  {
    id: "res-2",
    src: "/assets/images/home-ribbon/10-mentor-circle-md.webp",
    alt: "Mentors and students discussing a project in a small circle",
    slot: "tr",
    group: "researchers",
  },
  {
    id: "res-3",
    src: "/assets/images/home-ribbon/03-researcher-talk-md.webp",
    alt: "Researcher presenting lab work on stage",
    slot: "br",
    group: "researchers",
  },
  {
    id: "res-4",
    src: "/assets/images/home-ribbon/07-panel-mic-md.webp",
    alt: "Scientific speaker answering a question with a microphone",
    slot: "bl",
    group: "researchers",
  },

  // Students (4 corner slots)
  {
    id: "stu-1",
    src: "/assets/images/home-ribbon/20-community-team-md.webp",
    alt: "Young participants and mentors together after a session",
    slot: "tl",
    group: "students",
  },
  {
    id: "stu-2",
    src: "/assets/images/home-ribbon/19-auditorium-wide-md.webp",
    alt: "Packed hall of upper-secondary students at Taranto Biotech Days",
    slot: "tr",
    group: "students",
  },
  {
    id: "stu-3",
    src: "/assets/images/home-ribbon/05-students-hall-md.webp",
    alt: "Students seated in the conference auditorium",
    slot: "bl",
    group: "students",
  },
  {
    id: "stu-4",
    src: "/assets/images/home-ribbon/08-cloister-students-md.webp",
    alt: "School students gathered in the Taranto cloister courtyard",
    slot: "br",
    group: "students",
  },

  // Partners (4 corner slots)
  {
    id: "par-1",
    src: "/assets/images/home-ribbon/15-partners-unity-md.webp",
    alt: "Partner representatives smiling together in Taranto",
    slot: "tl",
    group: "partners",
  },
  {
    id: "par-2",
    src: "/assets/images/home-ribbon/09-partners-table-md.webp",
    alt: "International researchers and partners at a courtyard table",
    slot: "tr",
    group: "partners",
  },
  {
    id: "par-3",
    src: "/assets/images/home-ribbon/22-partners-stage-md.webp",
    alt: "Institutional partners speaking together at Taranto Biotech Days",
    slot: "bl",
    group: "partners",
  },
  {
    id: "par-4",
    src: "/assets/images/home-ribbon/16-partner-courtyard-md.webp",
    alt: "Partners and institutional guests in the stone courtyard",
    slot: "br",
    group: "partners",
  },

  // Ambient outer-edge tiles (always well clear of centered text)
  {
    id: "amb-1",
    src: "/assets/images/home-ribbon/01-castle-sea.webp",
    alt: "",
    slot: "ambTop",
    group: "ambient",
  },
  {
    id: "amb-2",
    src: "/assets/images/home-ribbon/18-castle-bridge.webp",
    alt: "",
    slot: "ambBottom",
    group: "ambient",
  },
  {
    id: "amb-3",
    src: "/assets/images/home-ribbon/04-ponte-girevole.webp",
    alt: "",
    slot: "ambLeft",
    group: "ambient",
  },
  {
    id: "amb-4",
    src: "/assets/images/home-ribbon/14-stone-arch.webp",
    alt: "",
    slot: "ambRight",
    group: "ambient",
  },
];

export const COURSE_PHASES_HOME = [
  {
    name: "Foundation",
    weeks: "Weeks 1 to 2",
    summary: "How agents work, ethics and real demos.",
    photo: "/assets/images/home-ribbon/05-students-hall.webp",
    tone: "color" as const,
  },
  {
    name: "Exploration",
    weeks: "Weeks 3 to 4",
    summary: "Health examples, track setup and project brief.",
    photo: "/assets/images/home-ribbon/10-mentor-circle.webp",
    tone: "soft" as const,
  },
  {
    name: "Build",
    weeks: "Weeks 5 to 8",
    summary: "Working prototype, mentor review and testing.",
    photo: "/assets/images/home-ribbon/03-researcher-talk.webp",
    tone: "mid" as const,
  },
  {
    name: "Showcase",
    weeks: "Weeks 9 to 10",
    summary: "3-minute demo, ethics check and certificate.",
    photo: "/assets/images/home-ribbon/08-cloister-students.webp",
    tone: "teal" as const,
  },
] as const;

export const COURSE_TRACKS_HOME = [
  { name: "No-Code", tools: "Make, n8n" },
  { name: "Low-Code", tools: "OpenClaw, Hermes, VSCode" },
  { name: "Full-Code", tools: "Agno, Python, VSCode" },
] as const;

export const RESEARCH_ONE_LINERS: Record<string, string> = {
  "cancer-risk-after-inflammatory-disease":
    "356,022 patients across five years of Italian hospital discharge records.",
  "which-subgroups-carry-which-risk":
    "Population cancer risk algorithm delivered under CODIGE (AGE-IT).",
  "evidence-brief-for-a-tumour-board":
    "AIOM and ESMO evidence brief prototype; awaiting regional approval.",
  "cohorts-too-small-to-analyse":
    "Small-cohort analysis methods, starting with propionic acidemia.",
};

export const IMPACT_ANCHORS = [
  {
    figure: "356,022",
    label: "Patients in our published Cancers (2026) cohort study.",
    href: "/programmes/cancer-risk-after-inflammatory-disease",
  },
  {
    figure: "1,200+",
    label: "At Taranto Biotech Days 2024, with speakers from Stanford, ETH Zurich and EPFL.",
    href: "/taranto",
  },
  {
    figure: "April 2025",
    label: "Founded in Taranto as Fondazione bioERGOtech ETS, launched at Palazzo Montecitorio.",
    href: "/about-us",
  },
] as const;
