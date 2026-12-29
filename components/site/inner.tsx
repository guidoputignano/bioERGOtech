import Image from "next/image";
import type { ReactNode } from "react";
import { Display } from "./display";
import type { Photo } from "./parts";
import { Rolling } from "./rise";
import s from "./editorial.module.css";
import i from "./inner.module.css";

/*
 * The large pieces that the pages of the main menu share: the split hero, the
 * row of figures and the closing over a photograph.
 */

/** The opening of a page: the words on one half, a photograph on the other, up to the edge of the screen. */
export function SplitHero({
  eyebrow,
  title,
  lead,
  photo,
  focus,
  dark = false,
  children,
  after,
}: {
  eyebrow: string;
  /** Words between asterisks are set in teal. */
  title: string;
  lead: string;
  photo: Photo;
  /** object-position of the photograph. */
  focus?: string;
  dark?: boolean;
  /** Buttons, inside an actions row. */
  children?: ReactNode;
  after?: ReactNode;
}) {
  return (
    <header className={`${i.hero} ${dark ? `${s.bandDark} ${i.heroDark}` : ""}`}>
      <div className={i.heroText}>
        <p className={`${s.eyebrow} ${s.eyebrowRule}`}>{eyebrow}</p>
        <Display text={title} className={i.heroTitle} />
        <p className={s.lead}>{lead}</p>
        {children && <div className={s.actions}>{children}</div>}
        {after}
      </div>
      <figure className={i.heroPhoto}>
        <Image src={photo.src} alt={photo.alt} fill priority sizes="(max-width: 960px) 100vw, 52vw" style={{ objectPosition: focus }} />
        <figcaption>{photo.caption}</figcaption>
      </figure>
    </header>
  );
}

/** A few results, large, with their digits rolling into place. */
export function Stats({ items, className = "" }: { items: readonly { value: string; label: string }[]; className?: string }) {
  return (
    <dl className={`${i.stats} ${className}`}>
      {items.map((x) => (
        <div key={x.label}>
          <dt>{x.label}</dt>
          <dd>
            <Rolling value={x.value} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** The last thing on a page: one sentence over a photograph, and what to do next. */
export function Closing({
  id,
  title,
  photo,
  focus,
  children,
}: {
  id: string;
  title: string;
  photo: Photo;
  focus?: string;
  children: ReactNode;
}) {
  return (
    <section className={`${s.bandDark} ${i.closing}`} id={id}>
      <div className={i.backdrop}>
        <Image src={photo.src} alt="" fill sizes="100vw" style={{ objectPosition: focus }} />
      </div>
      <div className={s.wrap}>
        <h2 className={i.closingTitle}>{title}</h2>
        {children}
      </div>
    </section>
  );
}
