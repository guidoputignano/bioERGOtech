import type { MetadataRoute } from "next";
import { articleMeta } from "./articles/[slug]/page";
import { PEOPLE } from "./people/people";
import { areasWithPages } from "@/lib/areas";
import { COURSE_LESSONS } from "./courses/course-data";
import { PROGRAMMES } from "@/lib/programmes";
import { TALKS, TALK_PATH, talkPath } from "./eventi/vivere-piu-a-lungo/talk/content";

const BASE = "https://www.bioergotech.org";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  // Core marketing and content pages, in rough order of importance.
  const staticRoutes: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
    { path: "/", priority: 1.0, changeFrequency: "weekly" },
    { path: "/eventi/vivere-piu-a-lungo", priority: 0.9, changeFrequency: "weekly" },
    // La prenotazione per le classi. La pagina di ogni classe (/classe/<codice>)
    // resta fuori: il codice fa da chiave ed è noindex.
    { path: "/eventi/vivere-piu-a-lungo/classi", priority: 0.8, changeFrequency: "weekly" },
    { path: "/eventi/vivere-piu-a-lungo/bando", priority: 0.8, changeFrequency: "weekly" },
    { path: "/eventi/vivere-piu-a-lungo/licei", priority: 0.8, changeFrequency: "weekly" },
    { path: "/eventi/vivere-piu-a-lungo/licei/iscrizione", priority: 0.7, changeFrequency: "weekly" },
    // I documenti del percorso: l'indice, le informative, il regolamento e i
    // due moduli che si firmano. Pubblici, cosi una scuola li ritrova da sola.
    { path: "/eventi/vivere-piu-a-lungo/licei/documenti", priority: 0.5, changeFrequency: "monthly" },
    { path: "/eventi/vivere-piu-a-lungo/licei/informativa-studenti", priority: 0.3, changeFrequency: "monthly" },
    { path: "/eventi/vivere-piu-a-lungo/licei/informativa-scuole", priority: 0.3, changeFrequency: "monthly" },
    { path: "/eventi/vivere-piu-a-lungo/licei/regolamento", priority: 0.3, changeFrequency: "monthly" },
    { path: "/eventi/vivere-piu-a-lungo/licei/adesione-scuola", priority: 0.3, changeFrequency: "monthly" },
    { path: "/eventi/vivere-piu-a-lungo/licei/istruzioni-docente", priority: 0.3, changeFrequency: "monthly" },
    // Il bando universitario e le sue due pagine pubbliche. Mancavano da qui
    // fin da quando il modulo e nato: la pagina esisteva, dichiarava il
    // proprio canonical, e nessuna mappa del sito la nominava.
    // Le aree riservate, /studente /commissione /admin, restano fuori di
    // proposito: sono noindex, e una sitemap che le elenca chiede a un
    // crawler di andare a sbattere contro un login.
    { path: "/eventi/vivere-piu-a-lungo/universita", priority: 0.8, changeFrequency: "weekly" },
    { path: "/eventi/vivere-piu-a-lungo/universita/guida", priority: 0.7, changeFrequency: "monthly" },
    { path: "/mentors", priority: 0.8, changeFrequency: "weekly" },
    {
      path: "/eventi/vivere-piu-a-lungo/universita/mentor/candidatura",
      priority: 0.6,
      changeFrequency: "monthly",
    },
    // Valgono per licei e universita, quindi stanno a livello dell'evento.
    {
      path: "/eventi/vivere-piu-a-lungo/linee-guida-mentor",
      priority: 0.5,
      changeFrequency: "monthly",
    },
    // I talk con gli esperti: la serie qui, ogni talk piu sotto. L'alias
    // breve /talk resta fuori, perche e un redirect.
    { path: TALK_PATH, priority: 0.7, changeFrequency: "weekly" },
    { path: "/programmes", priority: 0.9, changeFrequency: "weekly" },
    { path: "/agents", priority: 0.8, changeFrequency: "monthly" },
    { path: "/about-us", priority: 0.9, changeFrequency: "monthly" },
    { path: "/ambassadors", priority: 0.9, changeFrequency: "weekly" },
    { path: "/people", priority: 0.8, changeFrequency: "monthly" },
    { path: "/taranto", priority: 0.8, changeFrequency: "monthly" },
    { path: "/partner-with-us", priority: 0.8, changeFrequency: "monthly" },
    { path: "/partner-projects", priority: 0.8, changeFrequency: "monthly" },
    { path: "/build-with-us", priority: 0.8, changeFrequency: "monthly" },
    { path: "/join-us", priority: 0.8, changeFrequency: "monthly" },
    { path: "/articles", priority: 0.8, changeFrequency: "weekly" },
    { path: "/courses/agentic-ai", priority: 0.7, changeFrequency: "monthly" },
    { path: "/navigator", priority: 0.6, changeFrequency: "monthly" },
    { path: "/careers", priority: 0.7, changeFrequency: "weekly" },
    { path: "/contact", priority: 0.6, changeFrequency: "yearly" },
    { path: "/legal/privacy", priority: 0.2, changeFrequency: "yearly" },
    { path: "/cookie-policy", priority: 0.2, changeFrequency: "yearly" },
    { path: "/cookie-policy/it", priority: 0.2, changeFrequency: "yearly" },
  ];

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((r) => ({
    url: `${BASE}${r.path === "/" ? "" : r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));

  // One entry per expert talk, from the single list in talk/content.ts.
  const talkEntries: MetadataRoute.Sitemap = TALKS.map((t) => ({
    url: `${BASE}${talkPath(t.slug)}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  // One entry per research programme case study.
  const programmeEntries: MetadataRoute.Sitemap = PROGRAMMES.map((p) => ({
    url: `${BASE}/programmes/${p.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  // One entry per principal investigator page.
  const peopleEntries: MetadataRoute.Sitemap = PEOPLE.map((p) => ({
    url: `${BASE}/people/${p.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  // One entry per research area that has a page of its own.
  const areaEntries: MetadataRoute.Sitemap = areasWithPages().map((a) => ({
    url: `${BASE}/areas/${a.id}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  // One entry per course lesson. They render for logged out visitors, so they
  // are public pages and belong here. "introduction" is the exception: it is
  // still a "lesson coming soon" placeholder, and submitting a placeholder for
  // indexing costs more than the URL is worth.
  const lessonEntries: MetadataRoute.Sitemap = COURSE_LESSONS.filter(
    (l) => l.slug !== "introduction",
  ).map((l) => ({
    url: `${BASE}/courses/agentic-ai/lesson/${l.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));

  // One entry per article. articleMeta is the single source of truth for slugs.
  const articleEntries: MetadataRoute.Sitemap = Object.keys(articleMeta).map(
    (slug) => ({
      url: `${BASE}/articles/${slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    })
  );

  const standaloneArticles: MetadataRoute.Sitemap = [
    {
      url: `${BASE}/articles/newsletter-june-2026`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  return [
    ...staticEntries,
    ...talkEntries,
    ...programmeEntries,
    ...areaEntries,
    ...peopleEntries,
    ...lessonEntries,
    ...articleEntries,
    ...standaloneArticles,
  ];
}
