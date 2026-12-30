import Image from "next/image";
import type { ReactNode } from "react";
import { Print } from "@/components/home/reveal";
import s from "./editorial.module.css";

/**
 * The photographs of the events, one entry each: file, alt text and caption.
 * No page shows the same one twice, and each page of the main menu opens with
 * a photograph of its own.
 */
export const PHOTOS = {
  hero: {
    src: "/assets/images/2026/hero-arena-stage.webp",
    alt: "Three speakers on an arena stage in teal light, with students in the stands behind them",
    caption: "Students in the stands at the PalaMazzola, 10 December 2026",
  },
  fireside: {
    src: "/assets/images/2026/showcase-fireside.webp",
    alt: "Two people in conversation on a theatre stage under a large bioERGOtech screen",
    caption: "A conversation on stage at the Innovation Showcase, Teatro Fusco, 11 December 2026",
  },
  president: {
    src: "/assets/images/2026/president-stage.webp",
    alt: "Guido Putignano speaking on stage beside the presenter, with a full arena behind them",
    caption: "Guido Putignano, Founder and President, opens the day with the schools, 10 December 2026",
  },
  panel: {
    src: "/assets/images/2026/showcase-stage-panel.webp",
    alt: "Three speakers standing on the bioERGOtech stage in front of a large screen",
    caption: "The Innovation Showcase at Teatro Fusco, 11 December 2026",
  },
  press: {
    src: "/assets/images/2026/press-conference.webp",
    alt: "A press conference in a historic hall, with speakers at a table beside a bioERGOtech banner",
    caption: "The Foundation meets the press and local institutions",
  },
  keynote: {
    src: "/assets/images/2026/keynote-arena.webp",
    alt: "A speaker with a microphone on the arena stage, with a full audience behind",
    caption: "A keynote in front of the schools, 10 December 2026",
  },
  bigScreen: {
    src: "/assets/images/2026/showcase-keynote.webp",
    alt: "Two speakers on a theatre stage below a slide projected on a large screen",
    caption: "A keynote at Teatro Fusco, 11 December 2026",
  },
  seats: {
    src: "/assets/images/2026/arena-seats.webp",
    alt: "Rows of empty chairs in an arena, each with a bioERGOtech folder on the seat",
    caption: "Before the doors open: a folder on every seat, December 2026",
  },
  spotlight: {
    src: "/assets/images/2026/speaker-spotlight.webp",
    alt: "A speaker with a microphone under a spotlight on a dark stage",
    caption: "A speaker under the spotlight, 10 December 2026",
  },
  auditorium: {
    src: "/assets/images/2026/tbd-auditorium-crowd.webp",
    alt: "A full auditorium of students at Taranto Biotech Days, seen from behind the speakers.",
    caption: "A full auditorium at Taranto Biotech Days, October 2024",
  },
  courtyard: {
    src: "/assets/images/2026/tbd-courtyard-crowd.webp",
    alt: "Hundreds of students in coloured T-shirts in a historic stone courtyard, seen from above",
    caption: "Students in the courtyard at Taranto Biotech Days, October 2024",
  },
  banners: {
    src: "/assets/images/2026/tbd-courtyard-banners.webp",
    alt: "A stone courtyard with large Biotech Taranto letters, white tables and event banners on the arches",
    caption: "The courtyard before the doors open, Taranto Biotech Days, October 2024",
  },
  bioshot: {
    src: "/assets/images/2026/tbd-panel-bioshot.webp",
    alt: "Three panellists seated on stage, one speaking into a microphone, in front of a BioShot backdrop",
    caption: "The BioShot panel at Taranto Biotech Days, October 2024",
  },
  mentoring: {
    src: "/assets/images/2026/tbd-mentoring-group.webp",
    alt: "A small group in conversation, seated in a circle of orange chairs in a meeting room",
    caption: "A small-group session at Taranto Biotech Days, October 2024",
  },
} as const;

export type Photo = { src: string; alt: string; caption: string };

/** A photograph with its caption, 3:2. */
export function Figure({ photo, sizes }: { photo: Photo; sizes: string }) {
  return (
    <figure className={s.photo}>
      <Print>
        <div className={s.photoFrame}>
          <Image src={photo.src} alt={photo.alt} fill sizes={sizes} />
        </div>
      </Print>
      <figcaption>{photo.caption}</figcaption>
    </figure>
  );
}

/** The line above a headline. `n` is the place of the section in the page. */
export function Index({ n, children }: { n?: string; children: ReactNode }) {
  return (
    <p className={s.eyebrow}>
      {n && <span>{n}</span>}
      {children}
    </p>
  );
}

/** The head of a section: index, headline and, set low on the right, what it is about. */
export function SectionHead({ n, label, title, children }: { n: string; label: string; title: string; children?: ReactNode }) {
  return (
    <div className={s.head}>
      <div>
        <Index n={n}>{label}</Index>
        <h2 className={s.h2}>{title}</h2>
      </div>
      {children && <div>{children}</div>}
    </div>
  );
}
