import Image from "next/image";
import type { ReactNode } from "react";
import { Reveal } from "@/components/home/reveal";
import { GUARANTEES, TIMELINE } from "@/lib/home/copia";
import s from "./editorial.module.css";

/** The nine photographs of 2026, one entry each: file, alt text and caption. */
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
} as const;

export type Photo = { src: string; alt: string; caption: string };

/** A photograph with its caption, always 3:2. */
export function Figure({ photo, sizes, className }: { photo: Photo; sizes: string; className?: string }) {
  return (
    <figure className={`${s.photo} ${className ?? ""}`}>
      <div className={s.photoFrame}>
        <Image src={photo.src} alt={photo.alt} fill sizes={sizes} />
      </div>
      <figcaption>{photo.caption}</figcaption>
    </figure>
  );
}

/** The opening of every interior page: navy, with a photograph on the right when there is one. */
export function PageHero({
  eyebrow,
  title,
  lead,
  photo,
  children,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  photo?: Photo;
  /** Buttons, inside an actions row. */
  children?: ReactNode;
}) {
  const text = (
    <>
      <p className={s.eyebrow}>{eyebrow}</p>
      <h1 className={s.pageHeroTitle}>{title}</h1>
      <p className={s.lead}>{lead}</p>
      {children && <div className={s.actions}>{children}</div>}
    </>
  );
  if (!photo) {
    return (
      <header className={s.pageHero}>
        <div className={`${s.wrap} ${s.pageHeroTextOnly}`}>{text}</div>
      </header>
    );
  }
  return (
    <header className={s.pageHero}>
      <div className={s.pageHeroGrid}>
        <div className={s.pageHeroText}>{text}</div>
        <figure className={s.pageHeroImage}>
          <Image src={photo.src} alt={photo.alt} fill priority sizes="(max-width: 860px) 100vw, 50vw" />
          <figcaption>{photo.caption}</figcaption>
        </figure>
      </div>
    </header>
  );
}

/** From the first Biotech Days to 2027. */
export function Timeline() {
  return (
    <ol className={s.timeline}>
      {TIMELINE.map((m) => (
        <Reveal key={m.title} as="li" className={s.milestone}>
          <small>{m.when}</small>
          <h3>{m.title}</h3>
          <p>{m.text}</p>
        </Reveal>
      ))}
    </ol>
  );
}

/** The four guarantees, for the dark bands. */
export function Guarantees() {
  return (
    <ul className={s.columns}>
      {GUARANTEES.map((g, i) => (
        <Reveal key={g.title} as="li" ritardo={i * 70} className={s.column}>
          <h3 className={s.h3}>{g.title}</h3>
          <p>{g.text}</p>
        </Reveal>
      ))}
    </ul>
  );
}
