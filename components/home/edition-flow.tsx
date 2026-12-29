"use client";

import { useRef } from "react";
import { EDITION_2026, STUDENTS_IN_TEAMS, TEAMS_FORMED } from "@/lib/home/copia";
import { useHidden } from "./reveal";
import h from "./home.module.css";

/*
 * The four steps of the school edition as one flow, on one scale: students
 * first, then teams, where a team is as thick as the students in it (346 / 86,
 * about four). Every thread is one team. A thread that goes on reaches the
 * next step, and one that does not stops just after its own.
 */

const TEAM = STUDENTS_IN_TEAMS / TEAMS_FORMED;
const TOTAL = EDITION_2026[0].count;
/** Seven units along: two for each step, and one for the last. */
const STEP = 2;
const LENGTH = 7;
const BLOCK = 0.36;
/** How far a thread goes when it stops. */
const STUB = 0.3;
/** The share of a thread that is ink, the rest is the space before the next one. */
const INK = 2 / 3;

type Band = { from: number; to: number; at: number; size: number; tone: string };

function bands(): Band[] {
  const out: Band[] = [
    { from: 0, to: BLOCK, at: 0, size: TOTAL, tone: h.flowStudents },
    { from: BLOCK, to: STEP, at: 0, size: STUDENTS_IN_TEAMS, tone: h.flowStudentsOn },
    { from: BLOCK, to: BLOCK + STUB, at: STUDENTS_IN_TEAMS, size: TOTAL - STUDENTS_IN_TEAMS, tone: h.flowStudentsOn },
  ];
  EDITION_2026.slice(1).forEach((step, i) => {
    const start = (i + 1) * STEP;
    const next: number | undefined = EDITION_2026[i + 2]?.count;
    out.push({ from: start, to: next ? start + BLOCK : LENGTH, at: 0, size: (step.count - 1 + INK) * TEAM, tone: h.flowTeams });
    if (!next) return;
    for (let team = 0; team < step.count; team++) {
      const goesOn = team < next;
      out.push({
        from: start + BLOCK,
        to: goesOn ? start + STEP : start + BLOCK + STUB,
        at: team * TEAM,
        size: TEAM * INK,
        tone: goesOn ? h.flowTeamsOn : h.flowTeamsOff,
      });
    }
  });
  return out;
}

const BANDS = bands();

/** Across the page from the left, or down it with every step against the words on its right. */
function Flow({ down = false }: { down?: boolean }) {
  return (
    <svg
      className={down ? h.flowDown : h.flowAcross}
      viewBox={down ? `0 0 ${TOTAL} ${LENGTH}` : `0 0 ${LENGTH} ${TOTAL}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {BANDS.map((b, i) =>
        down ? (
          <rect key={i} className={b.tone} x={TOTAL - b.at - b.size} y={b.from} width={b.size} height={b.to - b.from} />
        ) : (
          <rect key={i} className={b.tone} x={b.from} y={b.at} width={b.to - b.from} height={b.size} />
        ),
      )}
    </svg>
  );
}

export function EditionFlow() {
  const ref = useRef<HTMLDivElement>(null);
  const hidden = useHidden(ref);
  return (
    <figure className={h.edition} aria-labelledby="edition-title">
      <h3 className={h.dataTitle} id="edition-title">
        The first school edition, 2026
      </h3>
      <div ref={ref} className={h.flow} data-hidden={hidden || undefined}>
        <ol>
          {EDITION_2026.map((x) => (
            <li key={x.label}>
              <p className={h.flowLabel}>
                <b>{x.count}</b> {x.label}
              </p>
              <p className={h.flowNote}>{x.note}</p>
            </li>
          ))}
        </ol>
        <Flow />
        <Flow down />
      </div>
      <figcaption>
        Drawn to one scale. The dark block counts students. Each teal thread is one team, as thick as its students:
        about four on average.
      </figcaption>
    </figure>
  );
}
