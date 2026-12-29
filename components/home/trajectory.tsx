"use client";

import { animate } from "framer-motion";
import { useEffect, useRef, type CSSProperties } from "react";
import { EASE, useHidden } from "./reveal";
import type { GROWTH } from "@/lib/home/copia";
import h from "./home.module.css";

const ROWS = 5;
const PITCH = 10;
const PER_WELL = 100;

/** Counts up to its number when `hidden` turns off. The server writes the final number. */
function Count({ to, suffix, hidden }: { to: number; suffix: string; hidden: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const waiting = useRef(false);
  const write = (n: number) => `${Math.round(n).toLocaleString("en-US")}${suffix}`;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (hidden) {
      waiting.current = true;
      return;
    }
    if (!waiting.current) return;
    waiting.current = false;
    const run = animate(0, to, {
      duration: 1.5,
      ease: EASE,
      onUpdate: (n) => (el.textContent = `${Math.round(n).toLocaleString("en-US")}${suffix}`),
    });
    return () => {
      run.stop();
      el.textContent = `${to.toLocaleString("en-US")}${suffix}`;
    };
  }, [hidden, to, suffix]);

  return <span ref={ref}>{write(to)}</span>;
}

/**
 * Growth drawn as a laboratory plate: one well is 100 people, filled when they
 * have been reached and empty when they are still a target. The bars are to
 * scale with one another.
 */
function Bar({ item, hidden }: { item: (typeof GROWTH)[number]; hidden: boolean }) {
  const wells = item.count / PER_WELL;
  const filled = item.reached / PER_WELL;
  const width = (20000 / PER_WELL / ROWS) * PITCH;
  return (
    <svg className={h.plate} viewBox={`0 0 ${width} ${ROWS * PITCH}`} aria-hidden="true" data-hidden={hidden || undefined}>
      {Array.from({ length: wells }, (_, i) => {
        const col = Math.floor(i / ROWS);
        return (
          <circle
            key={i}
            cx={col * PITCH + PITCH / 2}
            cy={(i % ROWS) * PITCH + PITCH / 2}
            r={3.4}
            className={i < filled ? h.wellFull : h.wellEmpty}
            style={{ "--d": `${col * 28 + (i % ROWS) * 14}ms` } as CSSProperties}
          />
        );
      })}
    </svg>
  );
}

function Step({ item }: { item: (typeof GROWTH)[number] }) {
  const ref = useRef<HTMLLIElement>(null);
  const hidden = useHidden(ref);
  return (
    <li ref={ref} className={h.growthRow}>
      <p className={h.growthYear}>{item.year}</p>
      <p className={h.growthNumber}>
        <Count to={item.count} suffix={item.suffix} hidden={hidden} />
      </p>
      <p className={h.growthText}>{item.text}</p>
      <Bar item={item} hidden={hidden} />
    </li>
  );
}

export function Trajectory({ steps }: { steps: typeof GROWTH }) {
  return (
    <figure className={h.growth}>
      <ol>
        {steps.map((g) => (
          <Step key={g.year} item={g} />
        ))}
      </ol>
      <figcaption>One well stands for 100 people. Empty wells are the students still to reach.</figcaption>
    </figure>
  );
}
