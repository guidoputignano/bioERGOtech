"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useEffect, useState } from "react";
import { MotionToggle } from "@/components/site/motion-toggle";
import type { Photo } from "@/components/site/parts";
import { useStill } from "@/lib/motion-pref";
import h from "./home.module.css";

const EVERY = 4500;

/**
 * The photographs of December 2026, one after the other in the same frame.
 * They change on their own, or when one of the bars is pressed. Pointing at
 * the frame holds the current one.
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
    <div
      className={h.frame}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      {photos.map((p, i) => {
        if (i > 0 && !ready) return null;
        const on = i === index;
        return (
          <motion.div
            key={p.src}
            className={h.frameSlide}
            aria-hidden={!on}
            initial={false}
            animate={{ opacity: on ? 1 : 0, scale: on && !still ? 1.07 : 1 }}
            transition={{
              opacity: { duration: 1.1, ease: "easeInOut" },
              scale: on && !still ? { duration: 7, ease: "linear" } : { duration: 0, delay: still ? 0 : 1.1 },
            }}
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
      <p className={h.frameTag}>Next edition · December 2027</p>
      <div className={h.frameFoot}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={index}
            className={h.frameCaption}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3 }}
          >
            {photos[index].tag}
          </motion.p>
        </AnimatePresence>
        <div className={h.frameControls} role="group" aria-label="Choose a photograph">
          {photos.map((p, i) => (
            <button
              key={p.src}
              type="button"
              className={h.frameBar}
              aria-label={`Photograph ${i + 1} of ${photos.length}: ${p.tag}`}
              aria-current={i === index ? "true" : undefined}
              onClick={() => setIndex(i)}
            >
              <span>
                {i === index && (
                  <i key={running ? "run" : "hold"} className={running ? h.frameFill : h.frameFull} style={{ animationDuration: `${EVERY}ms` }} />
                )}
              </span>
            </button>
          ))}
          <MotionToggle compact />
        </div>
      </div>
    </div>
  );
}
