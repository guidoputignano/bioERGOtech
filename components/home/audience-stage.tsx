"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import { EASE } from "./reveal";
import { Arrow, type Photo } from "@/components/site/parts";
import s from "@/components/site/editorial.module.css";
import h from "./home.module.css";

export type Audience = {
  id: string;
  tab: string;
  title: string;
  brings: string;
  receives: string;
  proof: { figure: string; text: string };
  cta: { href: string; label: string };
  more?: { href: string; label: string };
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
      <div className={h.tabs} role="tablist" aria-label="Who we serve" onKeyDown={onKeyDown}>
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
              <motion.span layoutId="audience-pill" className={h.tabPill} transition={{ type: "spring", stiffness: 380, damping: 34 }} />
            )}
            <span className={h.tabText}>{a.tab}</span>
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
              <motion.div
                className={h.panelText}
                initial={false}
                animate={{ y: on ? 0 : 18 }}
                transition={{ duration: on ? 0.6 : 0, delay: on ? 0.1 : 0.2, ease: EASE }}
              >
                <h3>{a.title}</h3>
                <dl>
                  <div>
                    <dt>What they bring</dt>
                    <dd>{a.brings}</dd>
                  </div>
                  <div>
                    <dt>What they receive</dt>
                    <dd>{a.receives}</dd>
                  </div>
                </dl>
                <p className={h.proof}>
                  <b>{a.proof.figure}</b>
                  <span>{a.proof.text}</span>
                </p>
                <div className={h.panelActions}>
                  <Link href={a.cta.href} className={s.btn}>
                    {a.cta.label}
                    <Arrow />
                  </Link>
                  {a.more && (
                    <Link href={a.more.href} className={s.link}>
                      {a.more.label}
                    </Link>
                  )}
                </div>
              </motion.div>
              <figure className={h.panelPhoto}>
                <motion.div
                  initial={false}
                  animate={{ scale: on ? 1 : 1.08 }}
                  transition={{ duration: on ? 1.1 : 0, delay: on ? 0 : 0.2, ease: EASE }}
                >
                  <Image src={a.photo.src} alt={a.photo.alt} fill sizes="(max-width: 960px) 100vw, 620px" style={{ objectPosition: a.focus }} />
                </motion.div>
                <figcaption>{a.photo.tag}</figcaption>
              </figure>
            </motion.div>
          );
        })}
      </div>
    </>
  );
}
