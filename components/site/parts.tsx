import Image from "next/image";
import type { ReactNode } from "react";
import { Print } from "@/components/home/reveal";
import { GUARANTEES, LOGOS, TIMELINE } from "@/lib/home/copia";
import { Display } from "./display";
import s from "./editorial.module.css";

export { Arrow } from "./arrow";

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

/** A photograph with its caption, 3:2 unless `tall`. */
export function Figure({ photo, sizes, tall, priority }: { photo: Photo; sizes: string; tall?: boolean; priority?: boolean }) {
  const image = (
    <div className={`${s.photoFrame} ${tall ? s.photoTall : ""}`}>
      <Image src={photo.src} alt={photo.alt} fill sizes={sizes} priority={priority} />
    </div>
  );
  return (
    <figure className={s.photo}>
      {priority ? image : <Print>{image}</Print>}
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

/** The opening of every interior page, with a framed photograph when there is one. */
export function PageHero({
  eyebrow,
  title,
  lead,
  photo,
  children,
}: {
  eyebrow: string;
  /** Words between asterisks are set in teal italic. */
  title: string;
  lead: string;
  photo?: Photo;
  /** Buttons, inside an actions row. */
  children?: ReactNode;
}) {
  return (
    <header className={s.pageHero}>
      <div className={`${s.wrap} ${photo ? s.pageHeroGrid : s.pageHeroOnly}`}>
        <div>
          <p className={`${s.eyebrow} ${s.eyebrowRule}`}>{eyebrow}</p>
          <Display text={title} className={s.pageHeroTitle} />
          <p className={s.lead}>{lead}</p>
          {children && <div className={s.actions}>{children}</div>}
        </div>
        {photo && <Figure photo={photo} sizes="(max-width: 860px) 100vw, 46vw" tall priority />}
      </div>
    </header>
  );
}

export type LedgerItem = { title: string; text: ReactNode };

/** Hairline rows: a title and what it means. `two` sets them in two columns. */
export function Ledger({ items, two = false }: { items: readonly LedgerItem[]; two?: boolean }) {
  return (
    <ul className={`${s.ledger} ${two ? s.ledgerTwo : ""}`}>
      {items.map((x) => (
        <li key={x.title} className={s.ledgerRow}>
          <h3 className={s.h3}>{x.title}</h3>
          {typeof x.text === "string" ? <p>{x.text}</p> : <div>{x.text}</div>}
        </li>
      ))}
    </ul>
  );
}

/** From the first Biotech Days to 2027, in full. */
export function Timeline() {
  return (
    <ol className={s.timeline}>
      {TIMELINE.map((m, i) => (
        <li key={m.title} className={`${s.milestone} ${i === TIMELINE.length - 1 ? s.milestoneNext : ""}`}>
          <small>{m.when}</small>
          <h3 className={s.h3}>{m.title}</h3>
          <p>{m.text}</p>
        </li>
      ))}
    </ol>
  );
}

/** The four guarantees. */
export const Guarantees = () => <Ledger items={GUARANTEES} two />;

/** The logo of a member or partner, cropped to its mark (see LOGOS in lib/home/copia.ts). */
export function MemberLogo({ name }: { name: (typeof LOGOS)[number]["name"] }) {
  const l = LOGOS.find((x) => x.name === name)!;
  const file = Math.round(l.width / l.ink);
  return (
    <div className={s.memberLogo} style={{ width: l.width }}>
      <Image src={l.src} alt="" width={l.file[0]} height={l.file[1]} sizes="320px" style={{ width: file }} />
    </div>
  );
}
