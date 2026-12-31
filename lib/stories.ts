/** The stories of /articles, newest first. Slugs and titles are those of the published pages. */
export const TOPICS = ["Foundation", "Members", "People", "Research and industry", "Events"] as const;
export type Topic = (typeof TOPICS)[number];

export type Story = {
  slug: string;
  topic: Topic;
  img: string;
  /** object-position of the cover, when the centre is not the part to keep. */
  focus?: string;
  date: string;
  title: string;
  excerpt: string;
  readTime: string;
};

export const STORIES: Story[] = [
  {
    slug: "news-hands-on-experience-gap-2026",
    topic: "Research and industry",
    img: "/assets/images/Home/Automation.webp",
    date: "July 4, 2026",
    title: "The Hands-On Experience Gap: Are Digital Scientists Replacing the Field Work Biotech Researchers Need?",
    excerpt: "Could lab automation replace the hands-on experience young researchers need?",
    readTime: "9 min read",
  },
  {
    slug: "newsletter-june-2026",
    topic: "Foundation",
    img: "/assets/images/Home/Ecosystem.webp",
    date: "June 2026",
    title: "Founding Edition: A Foundation Is Born",
    excerpt: "Our first newsletter: who we are, our hubs and our members.",
    readTime: "4 min read",
  },
  {
    slug: "news-predict-healthcare-joins-2026",
    topic: "Members",
    img: "/assets/images/News/Predict/predict-welcome.webp",
    date: "May 31, 2026",
    title: "Predict Healthcare Joins the Foundation",
    excerpt: "Predict Healthcare brings diagnostics and medical imaging expertise to the Foundation.",
    readTime: "4 min read",
  },
  {
    slug: "news-priver-joins-2026",
    topic: "Members",
    img: "/assets/images/News/Priver/priver-welcome.webp",
    focus: "50% 0%",
    date: "May 31, 2026",
    title: "Priver Joins the Foundation",
    excerpt: "Priver brings four decades of motion control and fluid power expertise.",
    readTime: "5 min read",
  },
  {
    slug: "news-genogra-preseed-2026",
    topic: "Research and industry",
    img: "/assets/images/Home/News/Guido_Walter.webp",
    date: "February 16, 2026",
    title: "GenoGra Closes €1M Pre-Seed Round and Launches First Pangenomic Analysis Platform",
    excerpt: "GenoGra raises €1M for pangenomic analysis, starting beyond human genomics.",
    readTime: "5 min read",
  },
  {
    slug: "launch-event",
    topic: "Events",
    img: "/assets/images/launch_event/first_image.webp",
    date: "October 29, 2025",
    title: "bioERGOtech Launch Event: Innovation Summit Recap",
    excerpt: "Our official launch at Palazzo Montecitorio, Rome, 28 and 29 October 2025.",
    readTime: "6 min read",
  },
  {
    slug: "news-interview-guido-putignano-2025",
    topic: "People",
    img: "/assets/images/News/Interview-Guido-Putignano/Guido Putignano.jpg",
    date: "August 7, 2025",
    title: "Thinking Like a Researcher, Acting Like an Entrepreneur",
    excerpt: "Guido Putignano on moving between academia and entrepreneurship.",
    readTime: "8 min read",
  },
  {
    slug: "news-lorenzo-tarricone-2025",
    topic: "People",
    img: "/assets/images/News/Lorenzo_Tarricone/IMG_28041.jpg",
    focus: "70% 50%",
    date: "July 23, 2025",
    title: "Lorenzo Tarricone: A Journey of Science, Innovation, and Dreams",
    excerpt: "Lorenzo Tarricone on bridging research and real-world impact.",
    readTime: "7 min read",
  },
  {
    slug: "news-alessia-soru-2025",
    topic: "People",
    img: "/assets/images/Home/News/Alessia.webp",
    date: "June 4, 2025",
    title: "From Sardinian Dreams to Scientific Pursuit: The Academic Journey of Alessia Soru",
    excerpt: "Alessia Soru explores traditional medicine and modern technology in cancer treatment.",
    readTime: "6 min read",
  },
  {
    slug: "news-cell-therapies-2024",
    topic: "Events",
    img: "/assets/images/Home/News/News_celltherapies.webp",
    date: "December 19, 2024",
    title: "Cell Therapy Breakthroughs: Academic-Industry Collaboration",
    excerpt: "How Taranto Biotech Days brought academia and industry together on cell therapies.",
    readTime: "8 min read",
  },
  {
    slug: "bioshot-2024",
    topic: "Events",
    img: "/assets/images/Home/News/beyond.webp",
    date: "December 2024",
    title: "BioShot 2024: The Full Story",
    excerpt: "The full story of the BioShot startup competition.",
    readTime: "8 min read",
  },
  {
    slug: "news-project-to-product",
    topic: "Events",
    img: "/assets/images/Home/News/product_pitch.webp",
    date: "November 20, 2024",
    title: "From Project to Product: BioShot Success Stories",
    excerpt: "Success stories from the BioShot competition at Taranto Biotech Days.",
    readTime: "7 min read",
  },
  {
    slug: "news-bioshot-2024",
    topic: "Events",
    img: "/assets/images/Home/News/beyond.webp",
    date: "November 10, 2024",
    title: "Beyond the Competition: How BioShot is Transforming the Biotech Ecosystem of Southern Italy",
    excerpt: "How BioShot and Biotech Days support innovation in Southern Italy.",
    readTime: "8 min read",
  },
];
