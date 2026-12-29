"use client";

import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import type { Photo } from "@/components/site/parts";
import { usePaused } from "@/lib/motion-pref";
import h from "./home.module.css";

/**
 * A row that drifts without end. The content is repeated so that the end of
 * one copy meets the start of the next; assistive technology reads it once.
 * It stops when hovered, when motion is paused, and with "reduce motion" on,
 * where it becomes a plain row that scrolls by hand.
 */
function Marquee({ children, seconds, reverse = false, copies = 2, className = "" }: { children: (copy: number) => ReactNode; seconds: number; reverse?: boolean; copies?: 2 | 4; className?: string }) {
  const paused = usePaused();
  return (
    <div className={`${h.marquee} ${className}`} data-paused={paused || undefined}>
      <div className={h.marqueeTrack} style={{ animationDuration: `${seconds}s`, animationDirection: reverse ? "reverse" : "normal" }}>
        {Array.from({ length: copies }, (_, copy) => (
          <ul key={copy} className={copy ? h.marqueeCopy : undefined} aria-hidden={copy > 0 || undefined}>
            {children(copy)}
          </ul>
        ))}
      </div>
    </div>
  );
}

export type TickerItem = { figure?: string; text: string };

export function Ticker({ items }: { items: readonly TickerItem[] }) {
  return (
    <Marquee seconds={64} className={h.ticker}>
      {() =>
        items.map((x) => (
          <li key={x.text}>
            {x.figure && <b>{x.figure}</b>} {x.text}
          </li>
        ))
      }
    </Marquee>
  );
}

/** `ratio` is the width of the tile for a height of 1; `focus` keeps the people in the frame. */
export type Tile = { photo: Photo; ratio: number; focus?: string };

export function PhotoMarquee({ tiles, reverse, seconds }: { tiles: readonly Tile[]; reverse?: boolean; seconds: number }) {
  return (
    <Marquee seconds={seconds} reverse={reverse} copies={4} className={h.photos}>
      {(copy) =>
        tiles.map(({ photo, ratio, focus }) => (
          <li key={photo.src} style={{ "--ratio": ratio } as CSSProperties}>
            <figure>
              <div className={h.tile}>
                <Image src={photo.src} alt={copy ? "" : photo.alt} fill sizes="(max-width: 860px) 380px, 520px" style={{ objectPosition: focus }} />
              </div>
              <figcaption>{photo.tag}</figcaption>
            </figure>
          </li>
        ))
      }
    </Marquee>
  );
}
