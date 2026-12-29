/**
 * The words that tell who the Foundation is, shared by the homepage,
 * /about-us, /ambassadors, /partner-with-us and the metadata, so that one fact
 * is written in one place. The text follows the V3 copy of 29 December 2026.
 *
 * Every figure is a result already achieved: the site publishes no numeric
 * target. Teams, projects, ratings and quotes come from the report on the
 * anonymous end-of-programme survey (closed on 5 December 2026: 84 students
 * and 14 teachers answered). The founding, the launch in Rome and the first
 * members are documented in app/articles. The conditions for the certificate are
 * those of the school programme (app/eventi/vivere-piu-a-lungo/licei/attestato).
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
  { name: "Predict Healthcare", src: "/assets/images/Members/predict-life-care.webp", file: [800, 300], width: 168, ink: 0.536 },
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

/**
 * The school edition of 2026, step by step. `size` puts the four steps on one
 * scale, in students: 346 students formed the 86 teams, so from the second
 * step on a team counts as 346 / 86 students, about four.
 */
export const STUDENTS_IN_TEAMS = 346;
export const TEAMS_FORMED = 86;
export const EDITION_2026 = [
  { count: 479, unit: "student", label: "students enrolled", note: "Open to high schools from July 2026" },
  { count: 86, unit: "team", label: "teams formed", note: "346 students in teams" },
  { count: 82, unit: "team", label: "projects delivered", note: "95% of teams delivered" },
  { count: 10, unit: "team", label: "finalist teams on stage", note: "10 December 2026" },
] as const;

/** The four results of the survey, each drawn in components/home/survey-charts.tsx. */
export const SURVEY = {
  rating: {
    figure: "4.2",
    of: "/ 5",
    title: "Student rating",
    caption: "74 of 84 students rated it 4 or 5.",
    /** How many students gave each mark, from 1 to 5. */
    counts: [0, 2, 8, 43, 31],
  },
  recommend: {
    figure: "8.4",
    of: "/ 10",
    title: "Student recommendation",
    caption: "39 of 84 gave 9 or 10; none below 5.",
    value: 8.4,
    lowest: 5,
  },
  usefulness: {
    figure: "4.6",
    of: "/ 5",
    title: "Usefulness rated by teachers",
    caption: "Average across 14 teachers surveyed.",
    value: 4.6,
  },
  repeat: {
    figure: "10",
    of: "of 14",
    title: "Teachers ready to repeat",
    caption: "10 answered yes, 4 maybe, 0 no.",
    yes: 10,
    maybe: 4,
    no: 0,
  },
} as const;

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
    text: "Priver and Predict Healthcare join as the Foundation's first members.",
    short: "Priver and Predict Healthcare join.",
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
  { topic: "Project work", text: "I enjoyed turning an idea into a real project." },
  { topic: "Beyond the curriculum", text: "Working on subjects that are often not covered in class." },
  { topic: "Ethics of AI", text: "Discovering the ethical problems linked to the use of AI." },
] as const;

export const QUOTE_SOURCE = "Anonymous student · End\u2011of\u2011programme survey, December 2026";
export const QUOTE_NOTE = "Answers were voluntary and anonymous. Translated from Italian.";

export const IMPROVING =
  "Students and teachers also asked for more time and a schedule better suited to the school year. We are using their answers to plan the 2027 edition.";

/** What a head teacher asks first. The full guarantees are on /partner-with-us. */
export const FOR_SCHOOLS = [
  {
    title: "Zero cost, full structure",
    text: "Always free for schools, students and families. Online lessons, team mentorship from active researchers and evaluation by the Commission are already organised.",
  },
  {
    title: "Built for the school calendar",
    text: "One referent teacher accompanies the school’s teams. For 2027, the schedule is being planned earlier and closer to the school year, as teachers requested. Students who complete the lessons and deliver a team project receive a certificate of participation, for the school’s recognition of hours.",
  },
  {
    title: "Independent and safe for minors",
    text: "The programme and its evaluation remain entirely with the Foundation and its Commission. Company challenges are approved for their educational value, student work is never commissioned, and no student data is ever shared with member companies.",
  },
] as const;

/** The four guarantees, in full on /partner-with-us: what makes the model credible for schools and families. */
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
