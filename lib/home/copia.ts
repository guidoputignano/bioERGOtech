/**
 * The words that tell who the Foundation is, shared by the homepage,
 * /about-us, /ambassadors, /partner-with-us and the metadata, so that one fact
 * is written in one place. The text follows the V3 copy of 29 December 2026.
 *
 * Every figure is a result already achieved: the site publishes no numeric
 * target. Teams, projects, ratings and quotes come from the report on the
 * anonymous end-of-programme survey (closed on 5 December 2026: 84 students
 * and 14 teachers answered). The founding, the launch in Rome and the first
 * members are documented in app/articles.
 *
 * Words between *asterisks* are set in teal italic by
 * components/site/display.tsx. Only the h1 of a page uses them.
 *
 * The survey answers were in Italian: the quotes are translations and say so.
 * They stay anonymous, as promised to whoever answered.
 */

/** Site-wide metadata. */
export const SITE = {
  title: "bioERGOtech Foundation: life sciences in Italy and Europe",
  description:
    "A non-profit foundation advancing biotechnology and the life sciences across Italy and Europe, with research, industry, universities and schools.",
  ogTitle: "Advancing the life sciences across Italy and Europe",
  ogDescription:
    "The bioERGOtech Foundation brings research, industry, universities and schools together around biotechnology and the life sciences.",
  ogImage: {
    url: "https://www.bioergotech.org/assets/images/og-foundation-2027.jpg",
    width: 1200,
    height: 630,
    alt: "Speakers on an arena stage in front of students, with the words: Advancing the life sciences across Italy and Europe",
  },
};

export const HERO = {
  eyebrow: "Fondazione bioERGOtech ETS · Non\u2011profit\u00a0foundation",
  title: "Advancing the *life sciences* across Italy and Europe.",
  lead: "The bioERGOtech Foundation brings research, industry, universities and schools together around biotechnology and the life sciences. Established in Italy as a non-profit, it runs programmes and public events, and is building a national network that will extend into Europe.",
} as const;

/** The line under the hero. */
export const PROOF = [
  { number: "2,800+", label: "Students reached" },
  { number: "82", label: "Student projects delivered in 2026" },
  { number: "100%", label: "Free for students and schools" },
] as const;

/**
 * Members and partners, with no individual role. `width` is the width of the
 * mark on the page and `ink` the share of the file that the mark takes up: the
 * files have different margins, and this gives the five the same visual weight.
 */
export const LOGOS = [
  { name: "Priver", src: "/assets/images/Members/priver.webp", file: [800, 300], width: 138, ink: 0.715 },
  { name: "Predict Life Care", src: "/assets/images/Members/predict-life-care.webp", file: [800, 300], width: 168, ink: 0.536 },
  { name: "G-Gravity", src: "/assets/images/Members/g-gravity.webp", file: [800, 300], width: 132, ink: 0.711 },
  { name: "SafesPro", src: "/assets/images/Members/safespro.webp", file: [800, 300], width: 196, ink: 0.85 },
  { name: "Giffoni Experience", src: "/assets/images/eventi/vivere-piu-a-lungo/partner/giffoni.webp", file: [440, 440], width: 112, ink: 1 },
] as const;

export const STEPS = [
  {
    title: "Free access for students",
    text: "Programmes, online courses, talks and the annual December event are free. Cost should never decide who gets to study the life sciences.",
    evidence: "479 students enrolled in the first school edition, in 2026.",
  },
  {
    title: "Guidance from active researchers",
    text: "Mentors from universities and research centres work beside the teams as their projects take form. An independent Commission evaluates every project delivered.",
    evidence: "86 teams formed and 82 projects delivered in 2026.",
  },
  {
    title: "Real questions from member companies",
    text: "Member companies propose challenges they know from their own fields in the life sciences. The Foundation approves each one for its educational value. Students are there to learn, and their work is never commissioned.",
    evidence: "First members joined in May 2026. Company challenges open with the 2027 programme.",
  },
  {
    title: "A network across Italy and into Europe",
    text: "Regional Ambassadors connect schools, universities, researchers and member companies near them. The network is being built across Italy, and European chapters will follow.",
    evidence: "Ambassador applications are open in all 20 Italian regions.",
  },
] as const;

/** Two achieved results, one well for every 100 people. They measure different groups, so no line or percentage joins them. */
export const GROWTH = [
  { when: "October 2024", figure: "1,200+", text: "participants at the first Biotech Days", wells: 12 },
  { when: "By December 2026", figure: "2,800+", text: "students reached to date", wells: 28 },
] as const;

export const EDITION_2026 = [
  { figure: "479", label: "students enrolled" },
  { figure: "86", label: "teams formed" },
  { figure: "82", label: "projects delivered" },
  { figure: "10", label: "finalist teams on stage" },
] as const;

export const SURVEY = [
  { figure: "4.2 / 5", label: "average student rating" },
  { figure: "8.4 / 10", label: "how likely students are to recommend the programme" },
  { figure: "4.6 / 5", label: "usefulness for students, rated by teachers" },
  { figure: "10 of 14", label: "teachers ready to repeat the programme" },
] as const;

export const SURVEY_SOURCE =
  "Anonymous end-of-programme survey, closed on 5 December 2026. Answered by 84 students and 14 teachers.";

/** `short` is the text on the homepage, `text` the one on /about-us. */
export const TIMELINE = [
  {
    when: "October 2024",
    title: "The first Biotech Days",
    text: "More than 1,200 participants meet researchers and innovators at the Taranto Biotech Days.",
    short: "More than 1,200 participants meet researchers and innovators.",
  },
  {
    when: "April 2025",
    title: "The Foundation is established",
    text: "Fondazione bioERGOtech ETS is established as a non-profit under the Italian Third Sector Code.",
    short: "Fondazione bioERGOtech ETS is established as a non-profit.",
  },
  {
    when: "October 2025",
    title: "Launch in Rome",
    text: "The Foundation is officially launched in the Sala della Regina at Palazzo Montecitorio.",
    short: "The official launch at Palazzo Montecitorio.",
  },
  {
    when: "May 2026",
    title: "The first member companies",
    text: "Priver and Predict Life Care join as the Foundation's first members.",
    short: "Priver and Predict Life Care join.",
  },
  {
    when: "July to September 2026",
    title: "The free programme opens",
    text: "Biotechnology and Artificial Intelligence opens to high schools in July and to university students in September.",
    short: "Open to high schools, then to university students.",
  },
  {
    when: "December 2026",
    title: "Projects on stage",
    text: "Ten finalist school teams present their work, followed by the Innovation Showcase. 82 projects were delivered during the school edition.",
    short: "Ten finalist teams and the Innovation Showcase.",
  },
  {
    when: "2027",
    title: "Regional chapters",
    text: "Ambassadors begin building chapters across Italy and preparing the first in Europe. The next December event closes the year.",
    short: "Ambassadors across Italy, and preparation for Europe.",
  },
] as const;

export const QUOTES = [
  "I enjoyed turning an idea into a real project.",
  "Working on subjects that are often not covered in class.",
  "Discovering the ethical problems linked to the use of AI.",
] as const;

export const QUOTE_SOURCE = "Anonymous students, end-of-programme survey, December 2026. Translated from Italian.";

export const IMPROVING =
  "Students and teachers also asked for more time and a schedule better suited to the school year. We are using their answers to plan the 2027 edition.";

/** The four guarantees: what makes the model credible for schools and families. */
export const GUARANTEES = [
  {
    title: "Independent evaluation",
    text: "The Foundation sets the programme, and its Commission evaluates the projects. A member never evaluates work that began with its own proposal.",
  },
  {
    title: "A life-science focus",
    text: "Every project belongs to the life sciences, or to a field that meets them.",
  },
  {
    title: "Education, never commissioned work",
    text: "Members may propose challenges. The Foundation approves them for what students will learn.",
  },
  {
    title: "Student data stays protected",
    text: "Member companies receive no student data. Any contact goes through the Foundation and, for high schools, through the school.",
  },
] as const;

/** The About page. */
export const COPIA_ABOUT = {
  metaTitle: "About us | bioERGOtech Foundation",
  metaDescription:
    "Fondazione bioERGOtech ETS is a non-profit foundation for biotechnology and the life sciences, connecting research, industry, universities and schools.",
  heroTitle: "A foundation for the *life sciences*.",
  heroIntro:
    "Fondazione bioERGOtech ETS is a non-profit working in biotechnology and the life sciences. We connect people who do research, use it in industry, teach it and study it.",
  statement: "Research, industry and education, working together.",
  narrative: [
    "Progress in the life sciences depends on people who rarely share a room. The Foundation gives researchers, companies, universities and schools practical reasons to work together.",
    "Our programmes put students in teams, with mentors from research and industry. Participation is free. Member companies support the work and can propose challenges from their fields, under rules set by the Foundation.",
    "The Foundation was established in Taranto in April 2025 and launched in Rome that October. It now works to a national mission, with European expansion ahead. Our name gives the reasoning in three words: bio, ergo, tech. Biology, therefore technology.",
  ],
  howWeWork: [
    {
      title: "Programmes for students",
      text: "Free programmes for high-school and university students, an online course open to anyone who wants to learn, and talks with experts.",
    },
    {
      title: "Mentors and a Commission",
      text: "Mentors from research and industry support the teams. An independent Commission evaluates every project delivered.",
    },
    {
      title: "Public events in December",
      text: "The best school projects are presented in public. In 2026, ten finalist teams took the stage on 10 December.",
    },
    {
      title: "Research",
      text: "The Foundation carries out its own research, published in peer-reviewed journals, with clinicians and scientists.",
    },
  ],
} as const;
