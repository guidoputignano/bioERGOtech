"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { MotionToggle } from "@/components/site/motion-toggle";
import { LOGOS } from "@/lib/home/copia";
import { usePaused } from "@/lib/motion-pref";
import s from "./editorial.module.css";
import m from "./logo-marquee.module.css";

/** Each half of the track repeats the five marks this often, to be wider than any screen. */
const REPEATS = 4;
const COPIES = Array.from({ length: REPEATS * 2 }, (_, i) => i);

/**
 * Members and partners in their own colours, on a line that never ends. The track holds two equal
 * halves and moves by exactly one of them, so the loop has no seam. It holds
 * still under the cursor or with the "Pause motion" button; with "reduce
 * motion" on, or in print, only the first five marks are there, centred and
 * still. Assistive technology reads those five and none of the copies.
 */
export function LogoMarquee({ title, note, id }: { title: string; /** A line under the marks. */ note?: string; id?: string }) {
  const paused = usePaused();
  return (
    <section className={m.logos} aria-labelledby="logos-title" id={id}>
      <div className={`${s.wrap} ${m.top}`}>
        <h2 id="logos-title">{title}</h2>
        <MotionToggle />
      </div>
      <div className={m.window}>
        <div className={m.track} data-paused={paused || undefined}>
          {COPIES.map((copy) => (
            <ul key={copy} className={m.group} aria-hidden={copy > 0 || undefined}>
              {LOGOS.map((l) => (
                <li key={l.name} style={{ "--w": `${l.width}px`, "--file": `${Math.round(l.width / l.ink)}px` } as CSSProperties}>
                  <Image src={l.src} alt={copy === 0 ? l.name : ""} width={l.file[0]} height={l.file[1]} sizes="320px" loading="eager" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      {note && (
        <div className={s.wrap}>
          <p className={m.note}>{note}</p>
        </div>
      )}
    </section>
  );
}
