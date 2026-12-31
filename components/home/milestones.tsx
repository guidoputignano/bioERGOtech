"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import { useRef } from "react";
import { useReduced } from "@/lib/motion-pref";
import h from "./home.module.css";

export type Milestone = { when: string; title?: string; text: string };

/** 2024 to 2027 on one line, which draws itself as the page scrolls past it. */
export function Milestones({ items }: { items: readonly Milestone[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.92", "end 0.6"] });
  const drawn = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });

  return (
    <div ref={ref} className={`${h.journey} ${items[0].title ? "" : h.journeyDates}`}>
      <div className={h.journeyLine} aria-hidden="true">
        <motion.div className={h.journeyAcross} style={{ scaleX: reduced ? 1 : drawn }} />
        <motion.div className={h.journeyDown} style={{ scaleY: reduced ? 1 : drawn }} />
      </div>
      <ol>
        {items.map((m, i) => (
          <li key={m.when} className={i === items.length - 1 ? h.journeyNext : undefined}>
            <small>{m.when}</small>
            {m.title && <h4>{m.title}</h4>}
            <p>{m.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
