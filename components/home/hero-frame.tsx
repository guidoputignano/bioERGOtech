"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useEffect, useState } from "react";
import { MotionToggle } from "@/components/site/motion-toggle";
import type { Photo } from "@/components/site/parts";
import { useStill } from "@/lib/motion-pref";
import h from "./home.module.css";

const EVERY = 5000;

/**
 * The photographs of December 2026, one after the other in the same frame,
 * with nothing on top of them: caption and controls sit in the bar below.
 * They change on their own, or when one of the bars is pressed. Pointing at
 * the frame, or moving the focus into it, holds the current one.
 */
export function HeroFrame({ photos, focus }: { photos: Photo[]; /** object-position of each photograph */ focus: string[] }) {
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  // Only the first photograph is in the page the server sends: the others are
  // fetched once it is on screen.
  const [ready, setReady] = useState(false);
  const still = useStill();
  const running = !still && !hovered && !focused;

  useEffect(() => setReady(true), []);

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % photos.length), EVERY);
    return () => clearTimeout(timer);
  }, [running, index, photos.length]);

  return (
    <figure
      className={h.frame}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <div className={h.framePhoto}>
        {photos.map((p, i) => {
          if (i > 0 && !ready) return null;
          const on = i === index;
          return (
            <motion.div
              key={p.src}
              className={h.frameSlide}
              aria-hidden={!on}
              initial={false}
              animate={{ opacity: on ? 1 : 0 }}
              transition={{ duration: 1.1, ease: "easeInOut" }}
            >
              <Image
                src={p.src}
                alt={p.alt}
                fill
                priority={i === 0}
                sizes="(max-width: 960px) 100vw, 600px"
                style={{ objectPosition: focus[i] }}
              />
            </motion.div>
          );
        })}
      </div>
      <figcaption className={h.frameBar}>
        <div>
          <p className={h.frameCaption}>{photos[index].caption}</p>
          <p className={h.frameNext}>Next edition · December 2027</p>
        </div>
        <div className={h.frameControls} role="group" aria-label="Choose a photograph">
          {photos.map((p, i) => (
            <button
              key={p.src}
              type="button"
              className={h.framePick}
              aria-label={`Photograph ${i + 1} of ${photos.length}: ${p.caption}`}
              aria-current={i === index ? "true" : undefined}
              onClick={() => setIndex(i)}
            >
              <span />
            </button>
          ))}
          <MotionToggle />
        </div>
      </figcaption>
    </figure>
  );
}
