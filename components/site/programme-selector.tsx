"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import type { Photo } from "@/components/site/parts";
import { nextTab } from "@/lib/roving";
import s from "./editorial.module.css";
import i from "./inner.module.css";

export type StudentProgramme = {
  id: string;
  tab: string;
  who: string;
  text: string;
  cta: { href: string; label: string };
  photo: Photo;
  focus?: string;
};

/**
 * The programmes for students: choose a name, see its photograph and its one
 * next step. The panels share one grid cell, so nothing below them moves, and
 * every link stays in the page for search engines.
 */
export function ProgrammeSelector({ items }: { items: readonly StudentProgramme[] }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const choose = (k: number) => {
    setActive(k);
    // On a phone the names scroll sideways: the chosen one comes fully into view.
    const tab = tabs.current[k];
    const row = tab?.parentElement;
    if (tab && row && row.scrollWidth > row.clientWidth) row.scrollTo({ left: tab.offsetLeft - row.offsetLeft - 24 });
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const to = nextTab(e.key, active, items.length);
    if (to === undefined) return;
    e.preventDefault();
    tabs.current[to]?.focus({ preventScroll: true });
    choose(to);
  };

  return (
    <div className={i.selector}>
      <div className={i.selectorTabs} role="tablist" aria-label="Choose a programme" onKeyDown={onKeyDown}>
        {items.map((p, k) => (
          <button
            key={p.id}
            ref={(el) => {
              tabs.current[k] = el;
            }}
            type="button"
            role="tab"
            id={`programme-tab-${p.id}`}
            aria-selected={k === active}
            aria-controls={`programme-${p.id}`}
            tabIndex={k === active ? 0 : -1}
            onClick={() => choose(k)}
          >
            {p.tab}
          </button>
        ))}
      </div>
      <div className={i.selectorStage}>
        {items.map((p, k) => (
          <div
            key={p.id}
            role="tabpanel"
            id={`programme-${p.id}`}
            aria-labelledby={`programme-tab-${p.id}`}
            inert={k !== active}
            data-on={k === active || undefined}
            className={i.selectorPanel}
          >
            <div className={i.selectorPhoto}>
              <Image src={p.photo.src} alt={p.photo.alt} fill sizes="(max-width: 960px) 100vw, 760px" style={{ objectPosition: p.focus }} />
            </div>
            <div className={i.selectorInfo}>
              <div>
                <span className={i.chip}>{p.who}</span>
                <p>{p.text}</p>
              </div>
              <Link href={p.cta.href} className={s.btn}>
                {p.cta.label}
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
