"use client";

import { useRef, type CSSProperties } from "react";
import { GROWTH } from "@/lib/home/copia";
import { useHidden } from "./reveal";
import h from "./home.module.css";

const PITCH = 10;
/** The scale of the plate comes from the largest result achieved. */
const COLUMNS = Math.max(...GROWTH.map((g) => g.wells));

/**
 * One row of a laboratory plate: a full well for every 100 people. The rows
 * share one scale, so their lengths can be compared. The wells appear from the
 * left, already full, when the row scrolls into view.
 */
function Row({ item }: { item: (typeof GROWTH)[number] }) {
  const ref = useRef<HTMLLIElement>(null);
  const hidden = useHidden(ref);
  return (
    <li ref={ref} className={h.plateRow}>
      <p className={h.plateWhen}>{item.when}</p>
      <p className={h.plateFigure}>
        <b>{item.figure}</b> {item.text}
      </p>
      <svg className={h.plate} viewBox={`0 0 ${COLUMNS * PITCH} ${PITCH}`} aria-hidden="true" data-hidden={hidden || undefined}>
        {Array.from({ length: item.wells }, (_, i) => {
          const cx = i * PITCH + PITCH / 2;
          return (
            <g key={i} style={{ "--d": `${i * 32}ms` } as CSSProperties}>
              <circle cx={cx} cy={PITCH / 2} r={4.3} className={h.wellRim} />
              <circle cx={cx} cy={PITCH / 2} r={3.35} className={h.well} />
            </g>
          );
        })}
      </svg>
    </li>
  );
}

export function Trajectory() {
  return (
    <figure className={h.growth}>
      <ol>
        {GROWTH.map((g) => (
          <Row key={g.when} item={g} />
        ))}
      </ol>
      <figcaption>
        One well stands for 100 people. The first row counts everyone at one event. The second counts students reached to
        date.
      </figcaption>
    </figure>
  );
}
