/**
 * The words that tell who the Foundation is, shared by the homepage,
 * /about-us, /ambassadors and /partner-with-us, so that one fact is written
 * in one place.
 *
 * Sources. The core statement, the four pillars, the four guarantees and the
 * timeline come from the President's communication strategy of 22 December
 * 2026. Teams, projects, ratings and quotes come from the report on the
 * anonymous end-of-programme survey (open from 30 November to 5 December
 * 2026: 84 students and 14 teachers answered). The students reached to date
 * and the 2027 target are given in the President's brief for the 2027
 * redesign. The rest is in the repository: the founding on 12 April 2025
 * (app/articles/newsletter-june-2026), the launch in Rome
 * (app/articles/[slug], launch-event), the first members (app/articles).
 *
 * Words between *asterisks* in a headline are set in emerald italic by
 * components/site/display.tsx.
 *
 * The survey answers were in Italian: the quotes are translations and say so.
 * They stay anonymous, as promised to whoever answered.
 */

/** The core statement, word for word from the strategy. */
export const MISSION =
  "The bioERGOtech Foundation brings young people closer to biotechnology and the life sciences, through hands-on projects alongside researchers and companies. For students, it is always free.";

/** The line under the hero. */
export const PROOF = [
  { number: "2,800+", label: "Students reached" },
  { number: "20,000", label: "2027 target" },
  { number: "100%", label: "Always free" },
] as const;

/** The band that runs below the hero: verified results only. */
export const TICKER = [
  { figure: "82", text: "student projects delivered in 2026" },
  { figure: "4.2/5", text: "student rating" },
  { figure: "8.4/10", text: "student recommendation" },
  { figure: "4.6/5", text: "teacher usefulness" },
  { text: "Launched at Palazzo Montecitorio" },
  { figure: "100%", text: "free for students" },
  { figure: "20", text: "Italian regions opening for 2027" },
] as const;

/**
 * Places and organisations in the Foundation's story, each with what it is.
 * Priver and Predict Healthcare are member companies. SafesPro is the body
 * that organises the December event with the Foundation, not a member.
 */
export const LANDMARKS = [
  { name: "Palazzo Montecitorio", role: "Launch in Rome, 2025" },
  { name: "Priver", role: "Member company" },
  { name: "Predict Healthcare", role: "Member company" },
  { name: "SafesPro", role: "Event organiser" },
  { name: "PalaMazzola", role: "School finals, 2026" },
  { name: "Teatro Fusco", role: "Innovation Showcase, 2026" },
] as const;

/** Three points of growth. `reached` is how many of `count` have been reached so far. */
export const GROWTH = [
  { year: "2024", count: 1200, reached: 1200, suffix: "+", text: "participants at the first Biotech Days" },
  { year: "2026", count: 2800, reached: 2800, suffix: "+", text: "students reached to date, with 82 projects delivered" },
  { year: "2027", count: 20000, reached: 2800, suffix: "", text: "students, our target across Italy" },
] as const;

export const SURVEY_NOTE =
  "The same survey, answered by 84 students and 14 teachers, is the source of the ratings on this page.";

export const PILLARS = [
  {
    title: "Always free for students",
    text: "Programmes, online courses, talks and the December event. Everything we offer students is free, and it stays that way.",
  },
  {
    title: "Alongside researchers",
    text: "Mentors from research and industry support the teams. An independent Commission of experts evaluates the projects.",
  },
  {
    title: "A bridge with member companies",
    text: "Priver and Predict Healthcare joined as the first members in May 2026. Member companies can propose real challenges from the life sciences.",
  },
  {
    title: "National now, European next",
    text: "Established in 2025 and launched at Palazzo Montecitorio in Rome, the Foundation is building an Ambassador Network across Italy ahead of its European expansion.",
  },
] as const;

export const TIMELINE = [
  {
    when: "October 2024",
    title: "The first Biotech Days",
    text: "Over 1,200 participants meet researchers and innovators at the Taranto Biotech Days.",
  },
  {
    when: "April 2025",
    title: "The Foundation is established",
    text: "Fondazione bioERGOtech ETS is formally established as a non-profit foundation under the Italian Third Sector Code.",
  },
  {
    when: "October 2025",
    title: "Official launch in Rome",
    text: "The Foundation is launched in the Sala della Regina at Palazzo Montecitorio.",
  },
  {
    when: "May 2026",
    title: "The first member companies",
    text: "Priver and Predict Healthcare join the Foundation as its first members.",
  },
  {
    when: "July to September 2026",
    title: "The free programme opens",
    text: "Biotechnology and Artificial Intelligence opens to high schools in July and to university students in September.",
  },
  {
    when: "December 2026",
    title: "Students on stage",
    text: "Ten finalist school teams present their projects on 10 December. The Innovation Showcase follows on 11 December.",
  },
  {
    when: "2027",
    title: "A national network",
    text: "Ambassadors across Italy, a target of 20,000 students, and the groundwork for European expansion.",
  },
] as const;

export const QUOTES = [
  "I loved turning an idea into a real project.",
  "Working on topics that are rarely covered in class.",
  "Discovering the ethical questions around the use of AI.",
] as const;

export const QUOTE_SOURCE = "Anonymous students, December 2026 end-of-programme survey. Translated from Italian.";

/** The same journey in six short stops, for the homepage. */
export const MILESTONES = [
  { when: "Oct 2024", title: "Biotech Days", text: "Over 1,200 participants meet researchers and innovators." },
  { when: "Apr 2025", title: "ETS founded", text: "The Foundation is formally established." },
  { when: "Oct 2025", title: "Palazzo Montecitorio", text: "The official launch, in Rome." },
  { when: "May 2026", title: "First members", text: "Priver and Predict Healthcare join." },
  { when: "Dec 2026", title: "Finals & Showcase", text: "Ten school teams and two days on stage." },
  { when: "2027", title: "A national network", text: "Ambassadors across Italy, and a target of 20,000 students." },
] as const;

/** The four guarantees of the strategy: what makes the model credible for schools and families. */
export const GUARANTEES = [
  {
    title: "An independent programme",
    text: "The programme and the evaluation stay with the Foundation and its Commission. Members propose, the Foundation approves.",
  },
  {
    title: "A life-science focus",
    text: "Every field of work belongs to the life sciences, or to the point where they meet another discipline.",
  },
  {
    title: "Challenges that teach",
    text: "Projects are formative challenges, not commissioned work. A member never evaluates projects that came from its own proposal.",
  },
  {
    title: "Student data protected",
    text: "Member companies receive no student data. Any contact goes through the Foundation and, for high schools, through the school.",
  },
] as const;

/** The About page. */
export const COPIA_ABOUT = {
  metaTitle: "About us | bioERGOtech Foundation",
  metaDescription:
    "Fondazione bioERGOtech ETS is a non-profit life science foundation. It connects students, schools, universities, researchers and member companies across Italy, with European expansion ahead.",
  heroTitle: "A foundation for the *life sciences*, starting with students.",
  heroIntro:
    "Fondazione bioERGOtech ETS is a non-profit foundation. We support the life sciences broadly, and we begin where they begin: with young people who get to work on something real.",
  statement: "Students are the *first step*, not the only one.",
  narrative: [
    "Supporting the life sciences means supporting the people who will carry them forward. We bring young people closer to biotechnology through hands-on projects, alongside researchers and companies. For students, it is always free.",
    "Around them, the Foundation connects schools, universities, research centres, member companies and institutions. Each brings something the others need: time and ideas, method and expertise, real questions from the field.",
    "The Foundation was established in Taranto in April 2025 and launched in Rome in October of the same year. Today its mission and its Ambassador Network cover all of Italy, and European expansion is the next step. Our name says where we start: bio, ergo, tech. Biology, therefore technology.",
  ],
  howWeWork: [
    {
      title: "Programmes for students",
      text: "Free programmes for high-school and university students, an online course open to anyone who wants to learn, and talks with experts.",
    },
    {
      title: "Mentors and a Commission",
      text: "Mentors from research and industry support the teams. A Commission of experts evaluates the projects independently.",
    },
    {
      title: "A stage in December",
      text: "The best school projects are presented in public. In 2026, ten finalist teams took the stage on 10 December.",
    },
    {
      title: "Research",
      text: "The Foundation's own research, published in peer-reviewed journals, keeps the work with students close to current science.",
    },
  ],
} as const;
