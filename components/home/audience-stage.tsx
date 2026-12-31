"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { Photo } from "@/components/site/parts";
import s from "@/components/site/editorial.module.css";
import h from "./home.module.css";

export type Audience = {
  id: string;
  tab: string;
  title: string;
  body?: string;
  /** The names of the two lines below, when the panel speaks to the reader. */
  labels?: readonly [string, string];
  brings: string;
  receives: string;
  proof: { figure: string; text: string };
  cta: { href: string; label: string };
  /** A second, quieter link beside the button. */
  more?: { href: string; label: string };
  /** Fine print under the button. */
  note?: ReactNode;
  photo: Photo;
  focus?: string;
};

/**
 * Four audiences, one stage. The panels share one grid cell, so the stage
 * keeps its height when the audience changes and every link stays in the page
 * for search engines. Arrow keys, Home and End move between the tabs.
 */
export function AudienceStage({ audiences }: { audiences: readonly Audience[] }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: KeyboardEvent) => {
    const last = audiences.length - 1;
    const next = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowDown: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      ArrowUp: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <>
      <div className={h.tabs} role="tablist" aria-label="Choose a group" onKeyDown={onKeyDown}>
        {audiences.map((a, i) => (
          <button
            key={a.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${a.id}`}
            aria-selected={i === active}
            aria-controls={`panel-${a.id}`}
            tabIndex={i === active ? 0 : -1}
            className={h.tab}
            onClick={() => setActive(i)}
          >
            {i === active && (
              <motion.span layoutId="audience-line" className={h.tabLine} transition={{ type: "spring", stiffness: 380, damping: 34 }} />
            )}
            {a.tab}
          </button>
        ))}
      </div>

      <div className={h.stage}>
        {audiences.map((a, i) => {
          const on = i === active;
          return (
            <motion.div
              key={a.id}
              role="tabpanel"
              id={`panel-${a.id}`}
              aria-labelledby={`tab-${a.id}`}
              inert={!on}
              className={h.panel}
              initial={false}
              animate={on ? { opacity: 1, visibility: "visible" } : { opacity: 0, transitionEnd: { visibility: "hidden" } }}
              transition={{ duration: on ? 0.45 : 0.2, delay: on ? 0.12 : 0 }}
            >
              <div className={h.panelText}>
                <h3>{a.title}</h3>
                {a.body && <p className={h.panelBody}>{a.body}</p>}
                <dl>
                  <div>
                    <dt>{a.labels?.[0] ?? "What they bring"}</dt>
                    <dd>{a.brings}</dd>
                  </div>
                  <div>
                    <dt>{a.labels?.[1] ?? "What they receive"}</dt>
                    <dd>{a.receives}</dd>
                  </div>
                </dl>
                <p className={h.proof}>
                  <b>{a.proof.figure}</b> {a.proof.text}
                </p>
                <div className={`${s.actions} ${s.actionsMixed}`}>
                  <Link href={a.cta.href} className={s.btn}>
                    {a.cta.label}
                  </Link>
                  {a.more && (
                    <Link href={a.more.href} className={s.link}>
                      {a.more.label}
                    </Link>
                  )}
                </div>
                {a.note}
              </div>
              <figure className={s.photo}>
                <div className={`${s.photoFrame} ${h.panelPhoto}`}>
                  <Image src={a.photo.src} alt={a.photo.alt} fill sizes="(max-width: 960px) 100vw, 620px" style={{ objectPosition: a.focus }} />
                </div>
                <figcaption>{a.photo.caption}</figcaption>
              </figure>
            </motion.div>
          );
        })}
      </div>
    </>
  );
}
