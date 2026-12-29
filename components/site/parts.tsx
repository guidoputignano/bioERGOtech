import Image from "next/image";
import type { ReactNode } from "react";
import { Reveal } from "@/components/home/reveal";
import { GUARANTEES, TIMELINE } from "@/lib/home/copia";
import { Display } from "./display";
import s from "./editorial.module.css";

export { Arrow } from "./arrow";

/** The nine photographs of 2026, one entry each: file, alt text, caption, and the short tag shown on the homepage. */
export const PHOTOS = {
  hero: {
    src: "/assets/images/2026/hero-arena-stage.webp",
    alt: "Three speakers on an arena stage in teal light, with students in the stands behind them",
    caption: "Students in the stands at the PalaMazzola, 10 December 2026",
    tag: "PalaMazzola · Dec 10, 2026 · School finals",
  },
  fireside: {
    src: "/assets/images/2026/showcase-fireside.webp",
    alt: "Two people in conversation on a theatre stage under a large bioERGOtech screen",
    caption: "A conversation on stage at the Innovation Showcase, Teatro Fusco, 11 December 2026",
    tag: "Teatro Fusco · Dec 11, 2026 · Innovation Showcase",
  },
  president: {
    src: "/assets/images/2026/president-stage.webp",
    alt: "Guido Putignano speaking on stage beside the presenter, with a full arena behind them",
    caption: "Guido Putignano, Founder and President, opens the day with the schools, 10 December 2026",
    tag: "PalaMazzola · Dec 10, 2026 · Opening address",
  },
  panel: {
    src: "/assets/images/2026/showcase-stage-panel.webp",
    alt: "Three speakers standing on the bioERGOtech stage in front of a large screen",
    caption: "The Innovation Showcase at Teatro Fusco, 11 December 2026",
    tag: "Teatro Fusco · Dec 11, 2026 · Research & industry",
  },
  press: {
    src: "/assets/images/2026/press-conference.webp",
    alt: "A press conference in a historic hall, with speakers at a table beside a bioERGOtech banner",
    caption: "The Foundation meets the press and local institutions",
    tag: "Press conference · With local institutions",
  },
  keynote: {
    src: "/assets/images/2026/keynote-arena.webp",
    alt: "A speaker with a microphone on the arena stage, with a full audience behind",
    caption: "A keynote in front of the schools, 10 December 2026",
    tag: "PalaMazzola · Dec 10, 2026 · Keynote",
  },
  bigScreen: {
    src: "/assets/images/2026/showcase-keynote.webp",
    alt: "Two speakers on a theatre stage below a slide projected on a large screen",
    caption: "A keynote at Teatro Fusco, 11 December 2026",
    tag: "Teatro Fusco · Dec 11, 2026 · Keynote",
  },
  seats: {
    src: "/assets/images/2026/arena-seats.webp",
    alt: "Rows of empty chairs in an arena, each with a bioERGOtech folder on the seat",
    caption: "Before the doors open: a folder on every seat, December 2026",
    tag: "PalaMazzola · Dec 2026 · A folder on every seat",
  },
  spotlight: {
    src: "/assets/images/2026/speaker-spotlight.webp",
    alt: "A speaker with a microphone under a spotlight on a dark stage",
    caption: "A speaker under the spotlight, 10 December 2026",
    tag: "PalaMazzola · Dec 10, 2026 · In the spotlight",
  },
} as const;

export type Photo = { src: string; alt: string; caption: string; tag: string };

/** A photograph with its caption, 3:2 unless `tall`. */
export function Figure({ photo, sizes, tall, priority }: { photo: Photo; sizes: string; tall?: boolean; priority?: boolean }) {
  const image = (
    <>
      <div className={`${s.photoFrame} ${tall ? s.photoTall : ""}`}>
        <Image src={photo.src} alt={photo.alt} fill sizes={sizes} priority={priority} />
      </div>
      <figcaption>{photo.caption}</figcaption>
    </>
  );
  if (priority) return <figure className={`${s.photo} ${s.enter}`}>{image}</figure>;
  return (
    <Reveal as="figure" kind="wipe" className={s.photo}>
      {image}
    </Reveal>
  );
}

/** The index above a headline, for example "01 · The mission". */
export function Index({ n, children }: { n?: string; children: ReactNode }) {
  return (
    <p className={s.eyebrow}>
      {n && `${n} · `}
      {children}
    </p>
  );
}

/** The head of a section: index, headline and, set low on the right, what it is about. */
export function SectionHead({
  n,
  label,
  title,
  children,
}: {
  n: string;
  label: string;
  /** Words between asterisks are set in emerald italic. */
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className={s.head}>
      <div>
        <Index n={n}>{label}</Index>
        <Display text={title} />
      </div>
      {children && <Reveal delay={0.15}>{children}</Reveal>}
    </div>
  );
}

/** The opening of every interior page: warm paper, with a framed photograph when there is one. */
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
    <div>
      <Index>{eyebrow}</Index>
      <Display as="h1" text={title} className={s.pageHeroTitle} entrance />
      <p className={`${s.lead} ${s.enter}`}>{lead}</p>
      {children && <div className={`${s.actions} ${s.enter}`}>{children}</div>}
    </div>
  );
  return (
    <header className={s.pageHero}>
      <div className={`${s.wrap} ${photo ? s.pageHeroGrid : s.pageHeroOnly}`}>
        {text}
        {photo && <Figure photo={photo} sizes="(max-width: 860px) 100vw, 46vw" tall priority />}
      </div>
    </header>
  );
}

export type LedgerItem = { title: string; text: ReactNode };

/**
 * Hairline rows: a title and what it means. `numbered` only where the order or
 * the count matters (four guarantees, four parts of the method).
 */
export function Ledger({ items, numbered = false, two = false }: { items: readonly LedgerItem[]; numbered?: boolean; two?: boolean }) {
  return (
    <ul className={`${s.ledger} ${numbered ? s.ledgerNumbered : s.ledgerPlain} ${two ? s.ledgerTwo : ""}`}>
      {items.map((x, i) => (
        <Reveal key={x.title} as="li" delay={two ? (i % 2) * 0.08 : 0} className={s.ledgerRow}>
          {numbered && (
            <span className={s.ledgerIndex} aria-hidden="true">
              0{i + 1}
            </span>
          )}
          <h3 className={s.h3}>{x.title}</h3>
          {typeof x.text === "string" ? <p>{x.text}</p> : <div>{x.text}</div>}
        </Reveal>
      ))}
    </ul>
  );
}

/** From the first Biotech Days to 2027, in full. */
export function Timeline() {
  return (
    <ol className={s.timeline}>
      {TIMELINE.map((m, i) => (
        <Reveal key={m.title} as="li" className={`${s.milestone} ${i === TIMELINE.length - 1 ? s.milestoneNext : ""}`}>
          <small>{m.when}</small>
          <h3 className={s.h3}>{m.title}</h3>
          <p>{m.text}</p>
        </Reveal>
      ))}
    </ol>
  );
}

/** The four guarantees. */
export const Guarantees = () => <Ledger items={GUARANTEES} numbered two />;
