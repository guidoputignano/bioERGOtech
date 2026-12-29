"use client";

import { motion, useInView } from "framer-motion";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { MotionToggle } from "@/components/site/motion-toggle";
import { QUOTES, QUOTE_NOTE, QUOTE_SOURCE } from "@/lib/home/copia";
import { useStill } from "@/lib/motion-pref";
import h from "./home.module.css";

const EVERY = 7000;
const LAST = QUOTES.length - 1;

/**
 * One quote at a time. They change on their own while the stage is on screen,
 * and hold when the visitor points at them, moves the focus into them, pauses
 * the page or asks the system for less motion. The quotes share one grid cell,
 * so the stage keeps its height, and all three stay in the page.
 */
export function Voices() {
  const ref = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const inView = useInView(ref, { amount: 0.4 });
  const still = useStill();
  const running = inView && !still && !hovered && !focused;

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setIndex((i) => (i === LAST ? 0 : i + 1)), EVERY);
    return () => clearTimeout(timer);
  }, [running, index]);

  const previous = index === 0 ? LAST : index - 1;
  const next = index === LAST ? 0 : index + 1;

  const onKeyDown = (e: KeyboardEvent) => {
    const to = { ArrowRight: next, ArrowDown: next, ArrowLeft: previous, ArrowUp: previous, Home: 0, End: LAST }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setIndex(to);
    tabs.current[to]?.focus();
  };

  return (
    <div
      ref={ref}
      className={h.voices}
      role="group"
      aria-label="Quotes from students"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <span className={h.quoteMark} aria-hidden="true">
        &ldquo;
      </span>

      <div className={h.quotes}>
        {QUOTES.map((q, i) => {
          const on = i === index;
          return (
            <motion.div
              key={q.topic}
              role="tabpanel"
              id={`quote-${i + 1}`}
              aria-labelledby={`quote-tab-${i + 1}`}
              tabIndex={on ? 0 : -1}
              inert={!on}
              className={h.quote}
              initial={false}
              animate={on ? { opacity: 1, visibility: "visible" } : { opacity: 0, transitionEnd: { visibility: "hidden" } }}
              transition={{ duration: on ? 0.6 : 0.25, delay: on ? 0.2 : 0 }}
            >
              <blockquote>{q.text}</blockquote>
            </motion.div>
          );
        })}
      </div>

      <div className={h.quoteSource}>
        <p>{QUOTE_SOURCE}</p>
        <p>{QUOTE_NOTE}</p>
      </div>

      <div className={h.quoteBar}>
        <div className={h.quoteTabs} role="tablist" aria-label="Choose a quote" onKeyDown={onKeyDown}>
          {QUOTES.map((q, i) => (
            <button
              key={q.topic}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`quote-tab-${i + 1}`}
              aria-selected={i === index}
              aria-controls={`quote-${i + 1}`}
              tabIndex={i === index ? 0 : -1}
              onClick={() => setIndex(i)}
            >
              {i === index && (
                <motion.span layoutId="quote-line" className={h.quoteLine} transition={{ type: "spring", stiffness: 380, damping: 34 }} />
              )}
              <small>0{i + 1}</small>
              {q.topic}
            </button>
          ))}
        </div>
        <div className={h.quoteSteps}>
          <button type="button" onClick={() => setIndex(previous)} aria-label="Previous quote">
            <Chevron back />
          </button>
          <button type="button" onClick={() => setIndex(next)} aria-label="Next quote">
            <Chevron />
          </button>
          <MotionToggle />
        </div>
      </div>
    </div>
  );
}

const Chevron = ({ back = false }: { back?: boolean }) => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={back ? "M7.5 1.5 3 6l4.5 4.5" : "M4.5 1.5 9 6l-4.5 4.5"} />
  </svg>
);
